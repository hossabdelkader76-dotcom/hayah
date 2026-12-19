/**
 * Bilingual person names.
 *
 * Arabic is the stored/default name; `name_en` (migration 0004) holds the
 * English display name. English mode shows name_en when present, then a
 * known seeded-name map (so seeded people read correctly even before the
 * migration runs), then the stored name as-is. Arabic mode is unchanged.
 */
export const KNOWN_NAME_EN: Record<string, string> = {
  "د. منى عبد الرحمن": "Dr. Mona Abdel Rahman",
  "د. أحمد السيد": "Dr. Ahmed El-Sayed",
  "د. سارة فؤاد": "Dr. Sara Fouad",
  "منى عبد الرحمن": "Mona Abdel Rahman",
  "أحمد السيد": "Ahmed El-Sayed",
  "سارة فؤاد": "Sara Fouad",
  "دعاء إبراهيم": "Doaa Ibrahim",
  "ياسمين حسن": "Yasmine Hassan",
  "رحاب علي": "Rehab Ali",
  "هالة محمود": "Hala Mahmoud",
  "إيمان سعيد": "Eman Said",
  "نورا خالد": "Nora Khaled",
  "أدمن 1": "Admin 1",
  "أدمن 2": "Admin 2",
  "أدمن 3": "Admin 3",
  "مريضة اختبار 1": "Test Patient 1",
  "مريضة اختبار 2": "Test Patient 2",
  "مريضة اختبار 3": "Test Patient 3",
};

export function displayName(
  name: string | null | undefined,
  nameEn: string | null | undefined,
  language: "ar" | "en",
): string {
  if (!name) return nameEn ?? "";
  if (language !== "en") return name;
  return nameEn?.trim() || KNOWN_NAME_EN[name.trim()] || name;
}

/**
 * Doctor specialty display. Arabic mode shows the stored specialty;
 * English mode prefers specialty_en (migration 0007), then the known
 * controlled-vocabulary translation via t(), then the stored free text
 * exactly as entered.
 */
export function displaySpecialty(
  specialty: string | null | undefined,
  specialtyEn: string | null | undefined,
  language: "ar" | "en",
  t: (value: string) => string,
): string {
  if (language === "en" && specialtyEn?.trim()) return specialtyEn.trim();
  return specialty ? t(specialty) : "";
}
