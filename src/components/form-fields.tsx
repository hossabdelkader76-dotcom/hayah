import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { passwordChecks } from "@/lib/validation";

export const inputClassName =
  "w-full rounded-lg border bg-background px-3 py-2.5 font-normal aria-[invalid=true]:border-destructive";

/** Inline validation message; `id` is referenced by the input's aria-describedby. */
export function FieldError({ id, message }: { id: string; message?: string | undefined }) {
  const { t } = usePreferences();
  if (!message) return null;
  return (
    <span id={id} role="alert" className="block text-sm font-normal text-destructive">
      {t(message)}
    </span>
  );
}

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Dictionary key for the inline error, if any. */
  error?: string | undefined;
  errorId: string;
};

/** Password input with a show/hide toggle. */
export function PasswordField({ error, errorId, className, ...props }: PasswordFieldProps) {
  const { t } = usePreferences();
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative block">
      <input
        {...props}
        type={visible ? "text" : "password"}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : props["aria-describedby"]}
        className={`${inputClassName} pe-11 ${className ?? ""}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t("إخفاء كلمة المرور") : t("إظهار كلمة المرور")}
        aria-pressed={visible}
        className="absolute inset-y-0 end-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </span>
  );
}

/** Live strong-password checklist + meter for new-password fields. */
export function PasswordStrength({ value }: { value: string }) {
  const { t } = usePreferences();
  if (!value) return null;
  const checks = passwordChecks(value);
  const items: Array<[boolean, string]> = [
    [checks.length, "8 أحرف على الأقل"],
    [checks.uppercase, "حرف كبير (A-Z)"],
    [checks.lowercase, "حرف صغير (a-z)"],
    [checks.number, "رقم"],
    [checks.symbol, "رمز مثل ! أو #"],
  ];
  const met = items.filter(([ok]) => ok).length;
  return (
    <span className="block space-y-1.5 pt-1">
      <span className="flex gap-1" aria-hidden="true">
        {items.map(([ok], i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${ok ? "bg-primary" : "bg-muted"}`}
          />
        ))}
      </span>
      <span className="block text-xs font-normal text-muted-foreground">
        {met === items.length ? t("كلمة مرور قوية.") : t("كلمة المرور ضعيفة بعد.")}
      </span>
      <ul className="space-y-0.5 text-xs font-normal">
        {items.map(([ok, label]) => (
          <li key={label} className={ok ? "text-primary" : "text-muted-foreground"}>
            {ok ? "✓" : "○"} {t(label)}
          </li>
        ))}
      </ul>
    </span>
  );
}

/** Move focus to the first field with an inline error after a failed submit. */
export function focusFirstInvalid(form: HTMLFormElement) {
  form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
}
