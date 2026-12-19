import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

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

  it("document declares Arabic and opts out of browser auto-translate", () => {
    const root = readFileSync(join(srcDir, "routes/__root.tsx"), "utf8");
    expect(root).toContain('<html lang="ar" dir="rtl" translate="no">');
    expect(root).toContain('content: "notranslate"');
  });
});
