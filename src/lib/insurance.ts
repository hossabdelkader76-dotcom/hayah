import { supabase } from "@/integrations/supabase/client";

/**
 * Medical insurance (migration 0014): admin-managed companies with a
 * default discount % and optional per-service overrides; each patient
 * saves one plan. Booking a service creates a bill in the DB trigger
 * with the discount applied; the helpers here mirror that math for
 * display (original / discount / final) before booking.
 */

export type InsuranceCompany = {
  id: string;
  nameAr: string;
  nameEn: string;
  defaultDiscountPercent: number;
  active: boolean;
};

export type ServiceDiscount = {
  companyId: string;
  serviceId: string;
  discountPercent: number;
};

export type PatientInsurance = {
  id: string;
  patientId: string;
  companyId: string;
  planName: string;
  memberNumber: string;
  validUntil: string | null;
};

export type InsuranceData = {
  /** False until migration 0014 is applied in Supabase. */
  available: boolean;
  companies: InsuranceCompany[];
  discounts: ServiceDiscount[];
  mine: PatientInsurance | null;
};

const empty: InsuranceData = { available: false, companies: [], discounts: [], mine: null };

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/** Per-service override wins over the company default. */
export function discountPercentFor(
  company: InsuranceCompany | null | undefined,
  serviceId: string,
  discounts: ServiceDiscount[],
): number {
  if (!company || !company.active) return 0;
  const override = discounts.find(
    (d) => d.companyId === company.id && d.serviceId === serviceId,
  );
  return clampPercent(override ? override.discountPercent : company.defaultDiscountPercent);
}

export type PriceBreakdown = {
  original: number;
  discountPercent: number;
  discountAmount: number;
  final: number;
};

export function applyDiscount(price: number, percent: number): PriceBreakdown {
  const original = Math.max(0, Number(price) || 0);
  const discountPercent = clampPercent(percent);
  const discountAmount = Math.round(original * discountPercent) / 100;
  return {
    original,
    discountPercent,
    discountAmount,
    final: Math.round((original - discountAmount) * 100) / 100,
  };
}

/** Breakdown for one service given the patient's saved plan (if any). */
export function priceForService(
  data: InsuranceData | null | undefined,
  service: { id: string; price: number },
): PriceBreakdown {
  const company = data?.mine
    ? data.companies.find((c) => c.id === data.mine!.companyId)
    : undefined;
  const expired =
    data?.mine?.validUntil != null &&
    data.mine.validUntil < new Date().toISOString().slice(0, 10);
  const percent = expired
    ? 0
    : discountPercentFor(company, service.id, data?.discounts ?? []);
  return applyDiscount(service.price, percent);
}

export function companyName(company: InsuranceCompany, language: "ar" | "en"): string {
  return language === "en" && company.nameEn.trim() ? company.nameEn : company.nameAr;
}

export async function fetchInsurance(patientId?: string | null): Promise<InsuranceData> {
  const [companies, discounts] = await Promise.all([
    supabase.from("insurance_companies").select("*").order("name_ar"),
    supabase.from("insurance_service_discounts").select("*"),
  ]);
  if (companies.error || discounts.error) return empty;
  let mine: PatientInsurance | null = null;
  if (patientId) {
    const { data, error } = await supabase
      .from("patient_insurance")
      .select("*")
      .eq("patient_id", patientId)
      .maybeSingle();
    if (error) return empty;
    if (data) {
      mine = {
        id: data.id,
        patientId: data.patient_id,
        companyId: data.company_id,
        planName: data.plan_name,
        memberNumber: data.member_number,
        validUntil: data.valid_until,
      };
    }
  }
  return {
    available: true,
    companies: (companies.data ?? []).map((c) => ({
      id: c.id,
      nameAr: c.name_ar,
      nameEn: c.name_en,
      defaultDiscountPercent: Number(c.default_discount_percent) || 0,
      active: c.active,
    })),
    discounts: (discounts.data ?? []).map((d) => ({
      companyId: d.company_id,
      serviceId: d.service_id,
      discountPercent: Number(d.discount_percent) || 0,
    })),
    mine,
  };
}

export async function savePatientInsurance(input: {
  patientId: string;
  companyId: string;
  planName: string;
  memberNumber: string;
  validUntil: string | null;
}): Promise<void> {
  const { error } = await supabase.from("patient_insurance").upsert(
    {
      patient_id: input.patientId,
      company_id: input.companyId,
      plan_name: input.planName.trim(),
      member_number: input.memberNumber.trim(),
      valid_until: input.validUntil || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "patient_id" },
  );
  if (error) throw new Error(error.message);
}

export async function removePatientInsurance(patientId: string): Promise<void> {
  const { error } = await supabase
    .from("patient_insurance")
    .delete()
    .eq("patient_id", patientId);
  if (error) throw new Error(error.message);
}

// --- admin ---------------------------------------------------------------

export async function createInsuranceCompany(input: {
  nameAr: string;
  nameEn: string;
  defaultDiscountPercent: number;
}): Promise<void> {
  const { error } = await supabase.from("insurance_companies").insert({
    name_ar: input.nameAr.trim(),
    name_en: input.nameEn.trim(),
    default_discount_percent: clampPercent(input.defaultDiscountPercent),
  });
  if (error) throw new Error(error.message);
}

export async function updateInsuranceCompany(
  id: string,
  patch: { defaultDiscountPercent: number; active: boolean },
): Promise<void> {
  const { error } = await supabase
    .from("insurance_companies")
    .update({
      default_discount_percent: clampPercent(patch.defaultDiscountPercent),
      active: patch.active,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteInsuranceCompany(id: string): Promise<void> {
  const { error } = await supabase.from("insurance_companies").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/** Set a per-service override; null percent removes it (back to default). */
export async function setServiceDiscount(
  companyId: string,
  serviceId: string,
  percent: number | null,
): Promise<void> {
  if (percent == null) {
    const { error } = await supabase
      .from("insurance_service_discounts")
      .delete()
      .eq("company_id", companyId)
      .eq("service_id", serviceId);
    if (error) throw new Error(error.message);
    return;
  }
  const { error } = await supabase.from("insurance_service_discounts").upsert(
    {
      company_id: companyId,
      service_id: serviceId,
      discount_percent: clampPercent(percent),
    },
    { onConflict: "company_id,service_id" },
  );
  if (error) throw new Error(error.message);
}
