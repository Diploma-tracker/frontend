import * as React from 'react';

import { XIcon } from '@phosphor-icons/react';

import { cn } from '../../../lib/utils';
import { Badge } from '../data-display/badge';
import { Button } from '../data-display/button';
import { Input } from './input';

export interface TagsInputProps extends Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange'
> {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  removeLabel: (value: string) => string;
}

/** Free-text ordered tags; validation and duplicate policy belong to the caller. */
export function TagsInput({
  value,
  onValueChange,
  removeLabel,
  className,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: TagsInputProps) {
  const [draft, setDraft] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inputRef.current!);

  // An externally replaced value (for example Discard) also replaces local input.
  React.useEffect(() => setDraft(''), [value]);

  const publish = (values: readonly string[]) => {
    if (disabled || readOnly) return;
    const text = draft.trim();
    setDraft('');
    if (text) onValueChange([...values, text]);
    else if (values !== value) onValueChange([...values]);
  };

  return (
    <div
      data-slot="tags-input"
      data-disabled={disabled || undefined}
      data-invalid={props['aria-invalid'] || undefined}
      className={cn(
        'ui:flex ui:min-h-9 ui:w-full ui:min-w-0 ui:flex-wrap ui:items-center ui:gap-1.5 ui:rounded-md ui:border ui:border-input ui:bg-transparent ui:px-2 ui:py-1 ui:text-sm ui:shadow-xs ui:transition-[color,box-shadow] ui:focus-within:border-ring ui:focus-within:ring-[3px] ui:focus-within:ring-ring/50 ui:data-[disabled=true]:opacity-50 ui:data-[invalid=true]:border-destructive ui:data-[invalid=true]:ring-destructive/20 ui:dark:bg-input/30',
        className,
      )}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) publish(value);
      }}
    >
      {value.map((tag, index) => (
        <Badge
          key={`${index}:${tag}`}
          className="ui:max-w-full ui:gap-1 ui:pr-0.5"
        >
          <span className="ui:min-w-0 ui:truncate" title={tag}>
            {tag}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={removeLabel(tag)}
            disabled={disabled || readOnly}
            className="ui:shrink-0 ui:rounded-full"
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              if (disabled || readOnly) return;
              // Remove and commit pending text together, not through competing blur updates.
              publish(value.filter((_, position) => position !== index));
              inputRef.current?.focus();
            }}
          >
            <XIcon />
          </Button>
        </Badge>
      ))}
      <Input
        {...props}
        ref={inputRef}
        disabled={disabled}
        readOnly={readOnly}
        value={draft}
        className="ui:h-7 ui:w-auto ui:min-w-20 ui:flex-1 ui:border-0 ui:bg-transparent ui:px-1 ui:py-0 ui:shadow-none ui:focus-visible:ring-0 ui:dark:bg-transparent"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={onBlur}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (event.key === 'Enter') {
            event.preventDefault();
            publish(value);
          }
        }}
      />
    </div>
  );
}
