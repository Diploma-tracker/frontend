# Architecture

## Layers

- `src/app/`: bootstrap, environment, i18n, router, providers, and global styles.
- `src/pages/`: route-level composition and local presentation state only.
- `src/layouts/`: reusable screen shells such as `PageLayout`.
- `src/modules/`: domain state and features for `app`, `auth`, `user`, `project-enrollment`, `defense`, `thesis-process`, `design`, `project-definition`, `forms`, and `bpmn-editor`.
- `src/shared/`: domain-neutral components, model helpers, utilities, assets, constants, and types.

Modules expose their supported API from their root `index.ts`. Cross-module deep imports are forbidden. Module `models/` own Reatom state, data fetching, mutations, and business rules; `features/` own interactions and rendering. A module with global concerns exposes one provider that composes its internal setup.

`shared/` must not depend on modules. Avoid new circular dependencies and do not
deepen the existing auth/user cycle. Module-specific constants stay inside their
module; transport-only helpers may live in a module's `api/`.

## Routing

TanStack Router generates `src/app/routeTree.gen.ts` from `src/app/routes`; never edit the generated file.
Route files select pages and read typed route context/params, not domain logic.

| Path                           | Screen                                 |
| ------------------------------ | -------------------------------------- |
| `/login`                       | Authentication                         |
| `/`                            | Role-specific home                     |
| `/project-enrollment`          | Role-specific enrollment list          |
| `/project-enrollment/$roundId` | Enrollment round                       |
| `/defense/$roundId`            | Defense schedule                       |
| `/schedule`                    | Student schedule                       |
| `/design`                      | Paginated definition management table  |
| `/design/$definitionId`        | Definition, forms and process designer |
| `/thesis-process`              | Current user's theses                  |
| `/thesis-process/$processId`   | Thesis process details                 |

Pathless `(auth)` and `(app)` groups apply authentication redirects. Role-specific screens use `roleBasedComponent`; permission-controlled fragments use `Guard`.

## Runtime integration

`src/app/main.tsx` initializes Reatom logging, i18n, CSS, and the shared API before rendering `ProvidersWrapper`. `src/app/api.ts` configures the API base URL; auth state manages its token. Do not repeat this wiring in features.

## Design editing ownership

`design/models/definition-list.ts` owns server pagination, creation, per-row publish/
cancel actions, and status batching for the management table. It never hydrates the
editor singleton as a side effect. Visible active operations are polled together via
one bounded status-only batch (definition/publication IDs and status), not by fetching
full rows or publication details on each tick. List data is refreshed after actions or
terminal transitions. Polling pauses in hidden tabs and is discarded on navigation,
pagination changes, or logout. The editor retains its detailed GET/ETag polling.

List badges are deliberately revision-based: unpublished definitions or editable draft
revision > 0 mean Has edits; a published editable draft at revision 0 means No edits.
No-op saves, reverting content, and cancellation bookkeeping may still count as edits.
This differs from unsaved browser dirty state. Publishing unchanged definitions is allowed.
Failed operations remain reserved with Retry publication and Cancel to edit actions.

`modules/design/models` is the integration boundary for the complete definition.
It owns HTTP requests, transport mapping, draft ID/revision, the saved baseline,
dirty state, field preview requests, and asynchronous publication tracking.
Pages only compose the design features and layout.

`project-definition`, `forms`, and `bpmn-editor` are data-driven editors. Their
public model APIs receive editing content, choices/catalogs, and read-only state.
Design collects their current data into one full draft replacement, including the
open form. Editor modules neither import design nor persist independently.
Field names/labels, role keys/names, form UUIDs/layouts, and source BPMN are kept
distinct. Value schemas are derived from local field previews, not saved in forms.

Save adopts canonical server content and revision. Discard restores the last
loaded/saved snapshot across all tabs, not another admin's latest draft. Conflicts
retain unsaved work and require an explicit reload decision. Dirty navigation
protection waits for successful Save before leaving.

Publication reserves the shared draft. All tabs remain read-only while reserved,
including terminal failure until cancellation or a restarted publication. The
single publication GET uses ETag/304; reload discovers a reserved operation through
draft metadata. Polling pauses in hidden tabs and stops on leaving/logout. Success
loads the current draft's new identity before editing resumes. Cancellation is a
separate server action, not Discard. Local BPMN/form reference checks improve feedback
but do not replace authoritative server validation.

## Definition identity

Definition fields and roles keep client-allocated UUIDs across Save, reload,
publication, and the next draft. Field labels and role names are display text,
not editable technical keys. The backend identifies core roles by kind and exposes
the domain-computed `required` flag on each role. The frontend uses this flag for
deletion guards, without inferring mandatory status from kind. It is not sent in
writable role content.
Forms reference definition fields through `field_id`, rules through `field_ids`,
and layout/JSON Schema/submission keys use those same UUIDs. BPMN role metadata
contains role UUIDs. A runtime field instance's own ID is distinct from its
`field_definition_id`. Design owns HTTP integration and supplies the child editors.
