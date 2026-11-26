import { abortVar, action, atom, effect, wrap } from '@reatom/core';

export interface PollResult<TState, TError> {
  id: string;
  state: TState | null;
  error: TError | null;
  continuePolling: boolean;
}

export interface PollingEntry<TState, TError> {
  state: TState | null;
  error: TError | null;
  nextPollAt: number;
  intervalMs: number;
}

export interface PollingRegistryConfig<TState, TError> {
  fetchBatch: (ids: string[]) => Promise<PollResult<TState, TError>[]>;
  getInterval: (state: TState | null) => number;
  networkError: () => TError;
  batchSize: number;
  maxRetryInterval: number;
  hiddenInterval: number;
}

interface PendingRead<TState, TError> {
  id: string;
  entry: PollingEntry<TState, TError>;
}

export function createPollingRegistry<TState, TError>(
  config: PollingRegistryConfig<TState, TError>,
  name: string,
) {
  const entries = atom<Record<string, PollingEntry<TState, TError>>>(
    {},
    `${name}.entries`,
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pendingPoll: Promise<void> | undefined;

  const register = action((ids: string[]): void => {
    entries.set((current) => {
      const next = { ...current };
      for (const id of ids) {
        next[id] ??= {
          state: null,
          error: null,
          nextPollAt: Date.now(),
          intervalMs: config.getInterval(null),
        };
      }
      return next;
    });
  }, `${name}.register`);

  const unregister = action((ids: string[]): void => {
    entries.set((current) => {
      const next = { ...current };
      for (const id of ids) delete next[id];
      return next;
    });
  }, `${name}.unregister`);

  const refresh = action(async (ids: string[]): Promise<void> => {
    // Replacing entries invalidates their results in the currently running batch.
    entries.set((current) => {
      const next = { ...current };
      for (const id of ids) {
        const entry = current[id];
        if (entry) next[id] = { ...entry, nextPollAt: Date.now() };
      }
      return next;
    });
    if (pendingPoll) await wrap(pendingPoll);
    // Cancelling one refresh caller must not cancel the shared polling cycle.
    await wrap(abortVar.spawn(poll));
  }, `${name}.refresh`);

  /** Select → fetch/apply → schedule. Concurrent callers share the same batch. */
  const poll = action(async (): Promise<void> => {
    clearTimeout(timer);
    if (pendingPoll) {
      await wrap(pendingPoll);
      return;
    }

    const batch = isPageHidden() ? [] : selectDueEntries();
    if (batch.length === 0) {
      scheduleNextPoll();
      return;
    }

    pendingPoll = fetchAndApply(batch);
    try {
      await wrap(pendingPoll);
    } finally {
      pendingPoll = undefined;
      scheduleNextPoll();
    }
  }, `${name}.poll`);

  function selectDueEntries(): PendingRead<TState, TError>[] {
    return pollableEntries()
      .filter(([, entry]) => entry.nextPollAt <= Date.now())
      .sort(([, left], [, right]) => left.nextPollAt - right.nextPollAt)
      .slice(0, config.batchSize)
      .map(([id, entry]) => ({ id, entry }));
  }

  async function fetchAndApply(
    batch: PendingRead<TState, TError>[],
  ): Promise<void> {
    let results: PollResult<TState, TError>[];
    try {
      results = await wrap(config.fetchBatch(batch.map(({ id }) => id)));
    } catch {
      results = batch.map(({ id }) => ({
        id,
        state: null,
        error: config.networkError(),
        continuePolling: true,
      }));
    }

    entries.set((current) => {
      const next = { ...current };
      for (const read of batch) {
        const entry = current[read.id];
        if (entry !== read.entry) {
          continue;
        }

        const result = results.find(({ id }) => id === read.id) ?? {
          id: read.id,
          state: null,
          error: config.networkError(),
          continuePolling: true,
        };
        const intervalMs =
          result.error !== null
            ? Math.min(config.maxRetryInterval, entry.intervalMs * 2)
            : config.getInterval(result.state);
        next[read.id] = {
          ...entry,
          state: result.error !== null ? entry.state : result.state,
          error: result.error,
          intervalMs,
          nextPollAt: result.continuePolling
            ? Date.now() + intervalMs
            : Infinity,
        };
      }
      return next;
    });
  }

  function scheduleNextPoll(): void {
    clearTimeout(timer);
    const available = pollableEntries();
    if (pendingPoll || available.length === 0) return;

    const nextPollAt = Math.min(
      ...available.map(([, entry]) => entry.nextPollAt),
    );
    const waitMs = isPageHidden()
      ? config.hiddenInterval
      : Math.max(0, nextPollAt - Date.now());
    timer = setTimeout(() => {
      void poll();
    }, waitMs);
  }

  function pollableEntries() {
    return Object.entries(entries()).filter(([, entry]) =>
      Number.isFinite(entry.nextPollAt),
    );
  }

  effect(scheduleNextPoll, `${name}.schedule`);

  return {
    entries,
    register,
    unregister,
    refresh,
  };
}

function isPageHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden;
}
