"use client";

import type { LucideIcon } from "lucide-react";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

const press = "transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100";

export function Card({ className = "", children, as: Tag = "section", ...rest }: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" }) {
  return (
    <Tag className={`rounded-xl border border-border-card bg-card shadow-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Seção com o título fora do bloco: título em cima, conteúdo (cards) embaixo. */
export function Section({
  id,
  title,
  meta,
  className = "",
  children,
}: {
  id: string;
  title: string;
  meta?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`flex flex-col gap-3 pt-2 ${className}`}>
      <div className="flex min-h-7 items-center justify-between gap-3 px-1">
        <h2 id={id} className="t-title-md text-text">
          {title}
        </h2>
        {meta}
      </div>
      {children}
    </section>
  );
}

type ButtonStyle = "primary" | "secondary" | "destructive";
export function Button({
  variant = "primary",
  className = "",
  ...rest
}: React.ComponentProps<"button"> & { variant?: ButtonStyle }) {
  const look =
    variant === "primary"
      ? "bg-action text-on-action"
      : variant === "destructive"
        ? "border border-divider bg-card text-danger"
        : "border border-divider bg-card text-text";
  return (
    <button
      type="button"
      className={`t-button inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full px-6 disabled:cursor-not-allowed disabled:opacity-40 ${press} ${look} ${className}`}
      {...rest}
    />
  );
}

export function IconButton({
  icon: Icon,
  label,
  variant = "surface",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; variant?: "action" | "surface" | "ghost" }) {
  const look =
    variant === "action"
      ? "bg-action text-on-action"
      : variant === "surface"
        ? "border border-border-card bg-card text-text shadow-card"
        : "text-text";
  return (
    <button
      type="button"
      aria-label={label}
      className={`inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full ${press} ${look} ${className}`}
      {...rest}
    >
      <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

export function Chip({ selected, className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`t-strong h-11 cursor-pointer rounded-full px-4 ${press} ${
        selected ? "bg-action text-on-action" : "border border-divider bg-card text-text"
      } ${className}`}
      {...rest}
    />
  );
}

export function Divider() {
  return <div aria-hidden="true" className="h-px w-full bg-divider" />;
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  showLabel = true,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  showLabel?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className={showLabel ? "t-strong text-text" : "sr-only"}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex gap-1 rounded-full bg-subtle p-1">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`t-strong h-11 flex-1 cursor-pointer rounded-full transition-colors duration-200 ${
                on ? "bg-card text-text shadow-card" : "text-text-2"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full px-1 transition-colors duration-200 ${
        checked ? "bg-action" : "bg-text-2"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-6 rounded-full transition-transform duration-200 ease-out ${
          checked ? "translate-x-5 bg-on-action" : "translate-x-0 bg-logo"
        }`}
      />
    </button>
  );
}

const fieldBox = "field flex h-[52px] items-center gap-2 rounded-md border border-divider bg-card px-4";

export function TextField({
  label,
  hint,
  error,
  prefix,
  ...rest
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> & { label: string; hint?: string; error?: string; prefix?: string }) {
  const id = useId();
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="t-strong text-text">
        {label}
      </label>
      <div className={fieldBox} style={error ? { borderColor: "var(--danger)" } : undefined}>
        {prefix && (
          <span aria-hidden="true" className="t-body shrink-0 text-[16px] text-text-2">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-describedby={desc}
          aria-invalid={error ? true : undefined}
          className="t-body min-w-0 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-text-2"
          {...rest}
        />
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="t-caption -mt-1 text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="t-caption -mt-1 text-text-2">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="t-strong text-text">
        {label}
      </label>
      <div className={`${fieldBox} relative`}>
        <select
          id={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="t-body h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-8 text-[16px] text-text outline-none"
          {...rest}
        >
          {children}
        </select>
        <ChevronDown size={24} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute right-4 text-text-2" />
      </div>
      {hint && (
        <p id={`${id}-hint`} className="t-caption -mt-1 text-text-2">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Caixa de seleção nativa (24px) com marca. O rótulo clicável fica com quem usa. */
export function Checkbox({ className = "", ...rest }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <span className={`relative flex size-6 shrink-0 ${className}`}>
      <input
        type="checkbox"
        className="peer absolute inset-0 cursor-pointer appearance-none rounded-[6px] border-2 border-text-2 checked:border-action checked:bg-action"
        {...rest}
      />
      <Check
        size={16}
        strokeWidth={2.5}
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 text-on-action opacity-0 peer-checked:opacity-100"
      />
    </span>
  );
}
