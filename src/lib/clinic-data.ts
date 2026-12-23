import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

/**
 * Live clinic data layer.
 *
 * The role pages used to render the static demo arrays in src/data/clinic.ts,
 * so real sign-ups (created in public.patients by the handle_new_user
 * trigger) never appeared anywhere. Everything here reads from Supabase
 * under the caller's RLS policies:
 * - doctors / doctor_schedules / services: any authenticated user
 * - patients / bills / appointments: staff, or the patient themselves
 * - nurses / nurse_tasks: staff only (never query these as a patient)
 */

export type DoctorRow = Tables<"doctors">;
export type ScheduleRow = Tables<"doctor_schedules">;
export type NurseRow = Tables<"nurses">;
export type PatientRow = Tables<"patients">;
export type BillRow = Tables<"bills">;
export type AppointmentRow = Tables<"appointments">;
export type NurseTaskRow = Tables<"nurse_tasks">;
export type ServiceRow = Tables<"services">;

export type ScheduleSlot = { id?: string; day: string; from: string; to: string };

export type DoctorView = {
  id: string;
  name: string;
  nameEn: string | null;
  specialty: string;
  specialtyEn: string | null;
  phone: string | null;
  years: number;
  cases: number;
  deliveries: number;
  surgeries: number;
  schedule: ScheduleSlot[];
};

export type BillView = {
  id: string;
  service: string;
  /** Final payable amount (after insurance discount). */
  price: number;
  originalPrice: number;
  discountPercent: number;
  discountAmount: number;
  insuranceName: string | null;
  paid: boolean;
};

export type PatientView = {
  id: string;
  userId: string | null;
  name: string;
  nameEn: string | null;
  age: number | null;
  phone: string | null;
  bloodType: string | null;
  status: string;
  pregnancyWeek: number | null;
  doctorId: string | null;
  doctorName: string | null;
  doctorNameEn: string | null;
  room: string | null;
  allergies: string;
  history: string;
  lastVisit: string | null;
  nextVisit: string | null;
  vitals: {
    bp: string | null;
    pulse: number | null;
    temp: number | null;
    weight: number | null;
  };
  bills: BillView[];
};

export type NurseView = { id: string; name: string; nameEn: string | null; shift: string; ward: string };
export type ServiceView = { id: string; name: string; price: number; available: boolean };

/** Row -> view; pre-0013 rows have no available column, so default true. */
export function mapService(row: {
  id: string;
  name: string;
  price: number | string;
  available?: boolean | null;
}): ServiceView {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price) || 0,
    available: row.available !== false,
  };
}

/** Validate an admin price/availability edit before it hits the DB. */
export function validateServiceUpdate(price: number): string | null {
  if (!Number.isFinite(price) || price < 0)
    return "السعر لازم يكون رقم صفر أو أكبر.";
  return null;
}

/**
 * Admin-only (RLS, migration 0013): edit a service price and/or toggle
 * whether it is available. Throws with the DB message on failure — e.g.
 * before 0013 is applied the available column does not exist yet.
 */
export async function updateService(
  id: string,
  patch: { price: number; available: boolean },
): Promise<void> {
  const invalid = validateServiceUpdate(patch.price);
  if (invalid) throw new Error(invalid);
  const { error } = await supabase
    .from("services")
    .update({ price: patch.price, available: patch.available })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export type AppointmentView = {
  id: string;
  patientId: string;
  patientName: string;
  patientNameEn: string | null;
  doctorId: string | null;
  doctorName: string | null;
  doctorNameEn: string | null;
  startsAt: string;
  type: string;
  status: string;
  cancelReason: string | null;
  cancelledBy: string | null;
};

export type NurseTaskView = {
  id: string;
  patientId: string;
  patientName: string;
  patientNameEn: string | null;
  dueAt: string;
  task: string;
  done: boolean;
};

const DAY_ORDER = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

/** "10:00:00" (Postgres time) -> "10:00"; already-short values pass through. */
export function shortTime(value: string | null | undefined): string {
  if (!value) return "-";
  return value.slice(0, 5);
}

export function mapDoctor(row: DoctorRow, schedules: ScheduleRow[]): DoctorView {
  return {
    id: row.id,
    name: row.name,
    nameEn: row.name_en ?? null,
    specialty: row.specialty,
    specialtyEn: row.specialty_en ?? null,
    phone: row.phone,
    years: row.years,
    cases: row.cases,
    deliveries: row.deliveries,
    surgeries: row.surgeries,
    schedule: schedules
      .filter((s) => s.doctor_id === row.id)
      .sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day))
      .map((s) => ({ id: s.id, day: s.day, from: shortTime(s.start_time), to: shortTime(s.end_time) })),
  };
}

export function mapPatient(
  row: PatientRow,
  bills: BillRow[],
  doctors: Pick<DoctorRow, "id" | "name" | "name_en">[],
): PatientView {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    nameEn: row.name_en ?? null,
    age: row.age,
    phone: row.phone,
    bloodType: row.blood_type,
    status: row.status,
    pregnancyWeek: row.pregnancy_week,
    doctorId: row.doctor_id,
    doctorName: doctors.find((d) => d.id === row.doctor_id)?.name ?? null,
    doctorNameEn: doctors.find((d) => d.id === row.doctor_id)?.name_en ?? null,
    room: row.room,
    allergies: row.allergies,
    history: row.history,
    lastVisit: row.last_visit,
    nextVisit: row.next_visit,
    vitals: { bp: row.bp, pulse: row.pulse, temp: row.temp, weight: row.weight },
    bills: bills
      .filter((b) => b.patient_id === row.id)
      .map((b) => ({
        id: b.id,
        service: b.service,
        price: Number(b.price) || 0,
        originalPrice: Number(b.original_price ?? b.price) || 0,
        discountPercent: Number(b.discount_percent) || 0,
        discountAmount: Number(b.discount_amount) || 0,
        insuranceName: b.insurance_name ?? null,
        paid: b.paid,
      })),
  };
}

export const billTotal = (bills: BillView[]) => bills.reduce((s, b) => s + b.price, 0);
export const billDue = (bills: BillView[]) =>
  bills.filter((b) => !b.paid).reduce((s, b) => s + b.price, 0);

export function mapAppointment(
  row: AppointmentRow,
  patients: Pick<PatientRow, "id" | "name" | "name_en">[],
  doctors: Pick<DoctorRow, "id" | "name" | "name_en">[],
): AppointmentView {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: patients.find((p) => p.id === row.patient_id)?.name ?? "-",
    patientNameEn: patients.find((p) => p.id === row.patient_id)?.name_en ?? null,
    doctorId: row.doctor_id,
    doctorName: doctors.find((d) => d.id === row.doctor_id)?.name ?? null,
    doctorNameEn: doctors.find((d) => d.id === row.doctor_id)?.name_en ?? null,
    startsAt: row.starts_at,
    type: row.type,
    status: row.status ?? "scheduled",
    cancelReason: row.cancel_reason ?? null,
    cancelledBy: row.cancelled_by ?? null,
  };
}

/** Local HH:MM for an ISO timestamp; "-" for missing/invalid values. */
export function appointmentTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** Local YYYY-MM-DD for an ISO timestamp; "-" for missing/invalid values. */
export function appointmentDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-CA");
}

async function selectAll<
  T extends keyof import("@/integrations/supabase/types").Database["public"]["Tables"],
>(table: T, orderBy: string): Promise<Tables<T>[]> {
  const { data, error } = await supabase.from(table).select("*").order(orderBy);
  if (error) throw new Error(`${table}: ${error.message}`);
  return (data ?? []) as Tables<T>[];
}

export type AdminData = {
  doctors: DoctorView[];
  nurses: NurseView[];
  services: ServiceView[];
  patients: PatientView[];
  appointments: AppointmentView[];
  revenue: number;
  due: number;
};

export async function fetchAdminData(): Promise<AdminData> {
  const [doctors, schedules, nurses, services, patients, bills, appointments] =
    await Promise.all([
      selectAll("doctors", "created_at"),
      selectAll("doctor_schedules", "start_time"),
      selectAll("nurses", "created_at"),
      selectAll("services", "price"),
      selectAll("patients", "created_at"),
      selectAll("bills", "created_at"),
      selectAll("appointments", "starts_at"),
    ]);
  const patientViews = patients.map((p) => mapPatient(p, bills, doctors));
  const allBills = patientViews.flatMap((p) => p.bills);
  return {
    doctors: doctors.map((d) => mapDoctor(d, schedules)),
    nurses: nurses.map((n) => ({ id: n.id, name: n.name, nameEn: n.name_en ?? null, shift: n.shift, ward: n.ward })),
    services: services.map(mapService),
    patients: patientViews,
    appointments: appointments.map((a) => mapAppointment(a, patients, doctors)),
    revenue: billTotal(allBills),
    due: billDue(allBills),
  };
}

export type DoctorData = {
  doctors: DoctorView[];
  patients: PatientView[];
  appointments: AppointmentView[];
};

/**
 * Doctor page data, scoped to the signed-in doctor (defense in depth on
 * top of the 0003 RLS policies): only his own doctor row/schedule, his own
 * appointments, his own patients (assigned to him or booked with him) and
 * those patients' bills. An admin session keeps the full view + selector.
 */
export async function fetchDoctorData(userId: string, isAdmin: boolean): Promise<DoctorData> {
  if (isAdmin) {
    const [doctors, schedules, patients, bills, appointments] = await Promise.all([
      selectAll("doctors", "created_at"),
      selectAll("doctor_schedules", "start_time"),
      selectAll("patients", "created_at"),
      selectAll("bills", "created_at"),
      selectAll("appointments", "starts_at"),
    ]);
    return {
      doctors: doctors.map((d) => mapDoctor(d, schedules)),
      patients: patients.map((p) => mapPatient(p, bills, doctors)),
      appointments: appointments.map((a) => mapAppointment(a, patients, doctors)),
    };
  }

  const { data: ownRows, error: ownError } = await supabase
    .from("doctors")
    .select("*")
    .eq("user_id", userId)
    .order("created_at");
  if (ownError) throw new Error(`doctors: ${ownError.message}`);
  const doctors = ownRows ?? [];
  const ownId = doctors[0]?.id;
  if (!ownId) return { doctors: [], patients: [], appointments: [] };

  const [schedulesResult, appointmentsResult, assignedResult] = await Promise.all([
    supabase.from("doctor_schedules").select("*").eq("doctor_id", ownId).order("start_time"),
    supabase.from("appointments").select("*").eq("doctor_id", ownId).order("starts_at"),
    supabase.from("patients").select("*").eq("doctor_id", ownId).order("created_at"),
  ]);
  if (schedulesResult.error) throw new Error(`doctor_schedules: ${schedulesResult.error.message}`);
  if (appointmentsResult.error)
    throw new Error(`appointments: ${appointmentsResult.error.message}`);
  if (assignedResult.error) throw new Error(`patients: ${assignedResult.error.message}`);

  const appointments = appointmentsResult.data ?? [];
  const patientById = new Map((assignedResult.data ?? []).map((p) => [p.id, p]));
  const bookedIds = [...new Set(appointments.map((a) => a.patient_id))].filter(
    (id) => !patientById.has(id),
  );
  if (bookedIds.length > 0) {
    const { data, error } = await supabase
      .from("patients")
      .select("*")
      .in("id", bookedIds)
      .order("created_at");
    if (error) throw new Error(`patients: ${error.message}`);
    for (const p of data ?? []) patientById.set(p.id, p);
  }
  const patients = [...patientById.values()];

  let bills: BillRow[] = [];
  if (patients.length > 0) {
    const { data, error } = await supabase
      .from("bills")
      .select("*")
      .in(
        "patient_id",
        patients.map((p) => p.id),
      )
      .order("created_at");
    if (error) throw new Error(`bills: ${error.message}`);
    bills = data ?? [];
  }

  return {
    doctors: doctors.map((d) => mapDoctor(d, schedulesResult.data ?? [])),
    patients: patients.map((p) => mapPatient(p, bills, doctors)),
    appointments: appointments.map((a) => mapAppointment(a, patients, doctors)),
  };
}

export type NurseData = {
  nurses: NurseView[];
  tasks: NurseTaskView[];
  inpatients: PatientView[];
};

export async function fetchNurseData(): Promise<NurseData> {
  const [nurses, tasks, patients, doctors] = await Promise.all([
    selectAll("nurses", "created_at"),
    selectAll("nurse_tasks", "due_at"),
    selectAll("patients", "created_at"),
    selectAll("doctors", "created_at"),
  ]);
  return {
    nurses: nurses.map((n) => ({ id: n.id, name: n.name, nameEn: n.name_en ?? null, shift: n.shift, ward: n.ward })),
    tasks: tasks.map((task) => ({
      id: task.id,
      patientId: task.patient_id,
      patientName: patients.find((p) => p.id === task.patient_id)?.name ?? "-",
      patientNameEn: patients.find((p) => p.id === task.patient_id)?.name_en ?? null,
      dueAt: task.due_at,
      task: task.task,
      done: task.done,
    })),
    inpatients: patients.filter((p) => p.room).map((p) => mapPatient(p, [], doctors)),
  };
}

export type PatientData = {
  /** Own record for a patient; every patient for an admin chooser. */
  patients: PatientView[];
  doctors: DoctorView[];
  services: ServiceView[];
  appointments: AppointmentView[];
};

/**
 * Patient page data. A patient session only ever asks for its own row
 * (RLS would enforce that anyway); an admin gets the full list for the
 * chooser. Nurses/nurse_tasks are staff-only and are never queried here.
 */
export async function fetchPatientData(userId: string, isAdmin: boolean): Promise<PatientData> {
  const [doctors, schedules, services] = await Promise.all([
    selectAll("doctors", "created_at"),
    selectAll("doctor_schedules", "start_time"),
    selectAll("services", "price"),
  ]);

  let patientRows: PatientRow[];
  if (isAdmin) {
    patientRows = await selectAll("patients", "created_at");
  } else {
    const { data, error } = await supabase
      .from("patients")
      .select("*")
      .eq("user_id", userId)
      .order("created_at");
    if (error) throw new Error(`patients: ${error.message}`);
    patientRows = data ?? [];
  }

  const ids = patientRows.map((p) => p.id);
  let bills: BillRow[] = [];
  let appointments: AppointmentRow[] = [];
  if (ids.length > 0) {
    const [billsResult, appointmentsResult] = await Promise.all([
      supabase.from("bills").select("*").in("patient_id", ids).order("created_at"),
      supabase.from("appointments").select("*").in("patient_id", ids).order("starts_at"),
    ]);
    if (billsResult.error) throw new Error(`bills: ${billsResult.error.message}`);
    if (appointmentsResult.error)
      throw new Error(`appointments: ${appointmentsResult.error.message}`);
    bills = billsResult.data ?? [];
    appointments = appointmentsResult.data ?? [];
  }

  return {
    patients: patientRows.map((p) => mapPatient(p, bills, doctors)),
    doctors: doctors.map((d) => mapDoctor(d, schedules)),
    services: services.map(mapService),
    appointments: appointments.map((a) => mapAppointment(a, patientRows, doctors)),
  };
}

/** Home-page counts for signed-in visitors; null when RLS/anon blocks them. */
export async function fetchHomeCounts(): Promise<{ doctors: number; services: number } | null> {
  const [doctors, services] = await Promise.all([
    supabase.from("doctors").select("id", { count: "exact", head: true }),
    supabase.from("services").select("id", { count: "exact", head: true }),
  ]);
  if (doctors.error || services.error || doctors.count == null || services.count == null)
    return null;
  return { doctors: doctors.count, services: services.count };
}

export interface PublicDoctor {
  id: string;
  name: string;
  nameEn: string | null;
  specialty: string;
  specialtyEn: string | null;
}

/**
 * Live doctor list for the public homepage, so the stats count and the
 * doctors section update automatically when an admin creates a doctor
 * account. Uses the public_doctors() RPC (migration 0010, name/specialty
 * only); falls back to a direct read for signed-in visitors if the RPC is
 * not applied yet. Returns null when neither works (caller keeps the
 * static fallback list).
 */
export async function fetchPublicDoctors(): Promise<PublicDoctor[] | null> {
  const rpc = await supabase.rpc("public_doctors" as never);
  const rows = (rpc.data ?? null) as
    | { id: string; name: string; name_en: string | null; specialty: string; specialty_en: string | null }[]
    | null;
  if (!rpc.error && rows) {
    return rows.map((d) => ({
      id: d.id,
      name: d.name,
      nameEn: d.name_en,
      specialty: d.specialty,
      specialtyEn: d.specialty_en,
    }));
  }
  const direct = await supabase
    .from("doctors")
    .select("id, name, name_en, specialty, specialty_en")
    .order("created_at", { ascending: true });
  if (direct.error || !direct.data) return null;
  return direct.data.map((d) => ({
    id: d.id,
    name: d.name,
    nameEn: d.name_en,
    specialty: d.specialty,
    specialtyEn: d.specialty_en,
  }));
}

export interface PublicService {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

/**
 * Live services/prices for the public homepage + quick search, so an
 * admin price edit or availability toggle shows without a redeploy.
 * Uses the public_services() RPC (migration 0013); falls back to a
 * direct read (public after 0013, signed-in before it). Returns null
 * when neither works (caller keeps the static fallback list).
 */
export async function fetchPublicServices(): Promise<PublicService[] | null> {
  const rpc = await supabase.rpc("public_services" as never);
  const rows = (rpc.data ?? null) as
    | { id: string; name: string; price: number | string; available: boolean | null }[]
    | null;
  if (!rpc.error && rows) return rows.map(mapService);
  const direct = await supabase
    .from("services")
    .select("id, name, price, available")
    .order("sort_order", { ascending: true });
  if (!direct.error && direct.data) return direct.data.map(mapService);
  // Pre-0013 database: no available/sort_order columns yet.
  const legacy = await supabase.from("services").select("id, name, price").order("price");
  if (legacy.error || !legacy.data) return null;
  return legacy.data.map(mapService);
}
