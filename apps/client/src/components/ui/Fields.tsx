import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { clsx } from 'clsx';

const baseField =
  'w-full rounded-md border border-sand bg-white px-3.5 py-2.5 text-[0.95rem] text-earth placeholder:text-earth-muted/60 transition-colors focus:border-saffron focus:outline-none disabled:bg-cream disabled:opacity-70';

interface FieldMeta {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldMeta>(
  ({ label, error, hint, id, className, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-earth">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={clsx(baseField, error && 'border-terracotta focus:border-terracotta', className)}
          {...props}
        />
        {error ? (
          <p className="text-xs text-terracotta" role="alert">{error}</p>
        ) : hint ? (
          <p className="text-xs text-earth-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & FieldMeta>(
  ({ label, error, hint, id, className, rows = 4, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-earth">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          aria-invalid={Boolean(error)}
          className={clsx(baseField, 'resize-y', error && 'border-terracotta focus:border-terracotta', className)}
          {...props}
        />
        {error ? (
          <p className="text-xs text-terracotta" role="alert">{error}</p>
        ) : hint ? (
          <p className="text-xs text-earth-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & FieldMeta>(
  ({ label, error, hint, id, className, children, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-earth">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={clsx(baseField, error && 'border-terracotta focus:border-terracotta', className)}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-xs text-terracotta" role="alert">{error}</p>
        ) : hint ? (
          <p className="text-xs text-earth-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Select.displayName = 'Select';
