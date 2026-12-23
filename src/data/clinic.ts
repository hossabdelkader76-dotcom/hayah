/**
 * Shared formatting helper plus the logged-out home-page fallback counts.
 *
 * Role pages read live rows from Supabase (src/lib/clinic-data.ts). The
 * static arrays below only seed the public home stats, because RLS allows
 * doctors reads to authenticated users only; signed-in visitors
 * get live counts instead. Services/prices are live via public_services()
 * (migration 0013, admin-editable price + availability); this static list
 * is only the fallback until that fetch returns / if it fails. Keep the lengths in sync with the DB seed.
 */
export const services = [
  { name: "كشف عادي", price: 400, available: true },
  { name: "كشف استشاري", price: 700, available: true },
  { name: "سونار 2D", price: 350, available: true },
  { name: "سونار 4D", price: 900, available: true },
  { name: "ولادة طبيعية", price: 8000, available: true },
  { name: "ولادة قيصرية", price: 15000, available: true },
  { name: "منظار رحمي", price: 12000, available: true },
  { name: "تحاليل متابعة حمل", price: 600, available: true },
  { name: "إقامة يوم بالقسم", price: 1500, available: true },
  { name: "حضانة يوم", price: 2500, available: true },
];

export const doctors = [
  { id: "d1", name: "د. منى عبد الرحمن", nameEn: "Dr. Mona Abdel Rahman" },
  { id: "d2", name: "د. أحمد السيد", nameEn: "Dr. Ahmed El-Sayed" },
  { id: "d3", name: "د. سارة فؤاد", nameEn: "Dr. Sara Fouad" },
];

export const egp = (n: number, language: "ar" | "en" = "ar") =>
  `${n.toLocaleString(language === "en" ? "en-US" : "ar-EG")} ${language === "en" ? "EGP" : "ج.م"}`;

/**
 * Department contact details shown on the Contact page and home page.
 * Edit these in one place before launch with the real address/numbers.
 */
export const clinicContact = {
  department: "قسم النساء والتوليد",
  address: "شارع الجامعة، بجوار المستشفى الجامعي، القاهرة",
  phones: ["0100 123 4567", "02 2365 4321"],
  emergencyPhone: "01094337194",
  ambulancePhone: "123",
  email: "obgyn@hayah-clinic.example",
  hours: "السبت – الخميس: 9 صباحاً – 9 مساءً",
  emergency: "طوارئ الولادة: على مدار 24 ساعة",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Cairo+University+Hospital",
};
