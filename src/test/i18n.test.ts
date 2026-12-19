import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { translateControlledVocabulary } from "@/components/Preferences";
import { BLOOD_TYPES, DEPARTMENT_VISIT_PURPOSE, PATIENT_STATUSES } from "@/lib/booking";
import { services } from "@/data/clinic";
import { articleCategories } from "@/data/articles";

const srcDir = join(process.cwd(), "src");

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "ui" ? [] : tsxFiles(path);
    return entry.name.endsWith(".tsx") ? [path] : [];
  });
}

const preferences = readFileSync(join(srcDir, "components/Preferences.tsx"), "utf8");
const mapKeys = new Set([...preferences.matchAll(/^\s*"([^"]+)":/gm)].map((m) => m[1]));

describe("i18n coverage", () => {
  it("every Arabic t() literal has an English entry", () => {
    const missing: string[] = [];
    for (const file of tsxFiles(srcDir)) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/\bt\("([^"]+)"\)/g)) {
        const key = match[1] ?? "";
        if (/[\u0600-\u06FF]/.test(key) && !mapKeys.has(key)) missing.push(`${file}: ${key}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("proper names and free-text data are never in the translation map", () => {
    for (const name of ["دعاء إبراهيم", "رحاب علي", "د. منى عبد الرحمن", "هالة محمود"]) {
      expect(mapKeys.has(name)).toBe(false);
    }
    // Data fields render as stored, never through t().
    for (const file of tsxFiles(srcDir)) {
      const source = readFileSync(file, "utf8");
      // Service names (s.name / service.name) are controlled vocabulary and
      // may be translated; person names and free text may not.
      expect(source).not.toMatch(
        /\bt\((task|p|n|d|doctor|doc|a|x)\.(name|task|allergies|history|patientName|doctorName)\)/,
      );
    }
  });

  it("every seeded DB controlled-vocabulary value has an English entry", () => {
    // Arabic literals seeded/defaulted in migration 0000 are controlled
    // vocabulary (specialty, status, ward, shift, service, weekday, type)
    // except proper names and free text, which render as stored.
    const freeTextOrNames = new Set([
      "د. منى عبد الرحمن", "د. أحمد السيد", "د. سارة فؤاد",
      "هالة محمود", "إيمان سعيد", "نورا خالد",
      "ياسمين حسن", "رحاب علي", "دعاء إبراهيم",
      "بنسلين", "حمل أول، سكر حمل مُتحكم فيه",
      "قيصرية سابقة 2022", "ولادة طبيعية منذ يومين",
      "قياس الضغط والنبض", "إعطاء مسكن ومتابعة النزيف", "تجهيز للعمليات",
    ]);
    const seed = readFileSync(
      join(process.cwd(), "drizzle/migrations/0000_obgyn_department.sql"),
      "utf8",
    );
    const values = new Set(
      [...seed.matchAll(/'([^']*[\u0600-\u06FF][^']*)'/g)].map((m) => m[1] ?? ""),
    );
    const missing = [...values].filter(
      (v) =>
        !freeTextOrNames.has(v) &&
        translateControlledVocabulary(v, "en") === v,
    );
    expect(missing).toEqual([]);
  });

  it("code-defined controlled vocabulary translates to English", () => {
    const vocab = [
      "نساء وتوليد",
      "استشاري نساء وتوليد",
      "أخصائي حقن مجهري وعقم",
      "أخصائي حمل حرج",
      "كشف",
      DEPARTMENT_VISIT_PURPOSE,
      ...PATIENT_STATUSES,
      ...services.map((s) => s.name),
      "أشعة / سونار",
      "تحليل",
      "تقرير",
    ];
    for (const v of vocab) {
      expect(translateControlledVocabulary(v, "en"), v).not.toMatch(/[\u0600-\u06FF]/);
      expect(translateControlledVocabulary(v, "ar"), v).toBe(v);
    }
    expect(translateControlledVocabulary("نساء وتوليد", "en")).toBe(
      "Obstetrics & Gynecology",
    );
    expect(translateControlledVocabulary("استشاري نساء وتوليد", "en")).toBe(
      "Consultant Obstetrician & Gynaecologist",
    );
    expect(translateControlledVocabulary("غرفة 3", "en")).toBe("Room 3");
    // Unknown/free text and blood types render as stored.
    expect(translateControlledVocabulary("بنسلين", "en")).toBe("بنسلين");
    for (const b of BLOOD_TYPES) expect(b).not.toMatch(/[\u0600-\u06FF]/);
    for (const c of articleCategories) {
      expect(c.label.en).not.toMatch(/[\u0600-\u06FF]/);
      expect(c.label.ar).toMatch(/[\u0600-\u06FF]/);
    }
  });

  it("controlled-vocabulary fields are not rendered raw", () => {
    for (const file of tsxFiles(srcDir)) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toMatch(/\{p\.status\}/);
      expect(source, file).not.toMatch(/\{p\.room \?\?/);
      expect(source, file).not.toMatch(/label \?\? f\.category\}<\/Pill>/);
    }
  });

  it("document declares Arabic and opts out of browser auto-translate", () => {
    const root = readFileSync(join(srcDir, "routes/__root.tsx"), "utf8");
    expect(root).toContain('<html lang="ar" dir="rtl" translate="no">');
    expect(root).toContain('content: "notranslate"');
  });
});
