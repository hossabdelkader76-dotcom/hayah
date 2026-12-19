/**
 * Client-side form validation. Each helper returns an Arabic dictionary
 * key for t() (see Preferences.tsx), or null when the value is valid.
 * Inline messages replace the browser's native bubbles, which always
 * render in the browser language inside our Arabic-first UI.
 */

export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequired(value: string): string | null {
  return value.trim() ? null : "هذا الحقل مطلوب.";
}

export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (!email) return "يرجى إدخال البريد الإلكتروني.";
  if (!EMAIL_PATTERN.test(email)) return "البريد الإلكتروني غير صالح.";
  return null;
}

export function validatePassword(
  value: string,
  { minLength = 0 }: { minLength?: number } = {},
): string | null {
  if (!value) return "يرجى إدخال كلمة المرور.";
  if (value.length < minLength) return "كلمة المرور قصيرة. استخدم 8 أحرف على الأقل.";
  return null;
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  if (!confirmation) return "يرجى تأكيد كلمة المرور.";
  if (confirmation !== password) return "كلمتا المرور غير متطابقتين.";
  return null;
}

/**
 * Egyptian mobile: exactly 11 digits starting with 01 (01 + 9 digits),
 * numeric only — no spaces, country code, or symbols.
 * Optional field: empty is fine, a provided value must match exactly.
 */
export function validatePhone(value: string): string | null {
  const phone = value.trim();
  if (!phone) return null;
  if (!/^01\d{9}$/.test(phone))
    return "رقم الهاتف يجب أن يكون 11 رقماً ويبدأ بـ 01 (مثال: 01012345678).";
  return null;
}

export type PasswordChecks = {
  length: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  symbol: boolean;
};

/** Individual strong-password requirements, for the live checklist/meter. */
export function passwordChecks(value: string): PasswordChecks {
  return {
    length: value.length >= PASSWORD_MIN_LENGTH,
    uppercase: /[A-Z]/.test(value),
    lowercase: /[a-z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  };
}

/**
 * Strong password for NEW passwords (sign-up and reset only; sign-in
 * never re-checks, so existing accounts keep working).
 * Policy: 8+ chars with uppercase, lowercase, number, and symbol.
 */
export function validateStrongPassword(value: string): string | null {
  if (!value) return "يرجى إدخال كلمة المرور.";
  const checks = passwordChecks(value);
  if (Object.values(checks).every(Boolean)) return null;
  return "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل تتضمن حرفاً كبيراً وحرفاً صغيراً ورقماً ورمزاً (مثل ! أو #).";
}
