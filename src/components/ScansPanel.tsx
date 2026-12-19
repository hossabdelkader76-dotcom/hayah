import { useRef, useState, type DragEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, ImageIcon, Trash2, UploadCloud, ExternalLink } from "lucide-react";
import { Panel, Pill } from "@/components/Shell";
import { DataEmpty, DataError, DataLoading } from "@/components/DataState";
import { usePreferences } from "@/components/Preferences";
import {
  ALLOWED_TYPES,
  MAX_FILE_BYTES,
  deletePatientFile,
  getFileUrl,
  listPatientFiles,
  uploadPatientFile,
  type FileCategory,
  type PatientFile,
} from "@/lib/extras";

const categories: { value: FileCategory; label: string }[] = [
  { value: "scan", label: "أشعة / سونار" },
  { value: "lab", label: "تحليل" },
  { value: "report", label: "تقرير" },
];

function formatSize(bytes: number | null) {
  if (!bytes) return "";
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Upload and browse a patient's scans / lab tests / reports.
 * Files live in a private bucket and open through short-lived signed URLs.
 * `canDelete` is staff-only (enforced again by RLS).
 */
export function ScansPanel({ patientId, canDelete }: { patientId: string; canDelete: boolean }) {
  const { language, t } = usePreferences();
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<FileCategory>("scan");
  const [dragging, setDragging] = useState(false);
  const key = ["patient-files", patientId];

  const files = useQuery({ queryKey: key, queryFn: () => listPatientFiles(patientId) });

  const upload = useMutation({
    mutationFn: (file: File) => uploadPatientFile(patientId, file, category),
    onSuccess: () => {
      toast.success(t("تم رفع الملف."));
      void qc.invalidateQueries({ queryKey: key });
    },
    onError: () => toast.error(t("تعذر رفع الملف.")),
  });

  const remove = useMutation({
    mutationFn: (f: PatientFile) => deletePatientFile(f),
    onSuccess: () => {
      toast.success(t("تم حذف الملف."));
      void qc.invalidateQueries({ queryKey: key });
    },
    onError: () => toast.error(t("تعذر الحذف.")),
  });

  function pick(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) return void toast.error(t("نوع الملف غير مدعوم."));
    if (file.size > MAX_FILE_BYTES) return void toast.error(t("الملف أكبر من 10 ميجابايت."));
    upload.mutate(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files);
  }

  async function open(f: PatientFile) {
    try {
      window.open(await getFileUrl(f.storage_path), "_blank", "noopener,noreferrer");
    } catch {
      toast.error(t("تعذر فتح الملف."));
    }
  }

  return (
    <Panel title="الأشعة والتحاليل">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="text-sm text-muted-foreground" htmlFor={`cat-${patientId}`}>{t("نوع الملف")}</label>
        <select
          id={`cat-${patientId}`}
          value={category}
          onChange={(e) => setCategory(e.target.value as FileCategory)}
          className="rounded-lg border bg-background px-3 py-1.5 text-sm"
        >
          {categories.map((c) => (
            <option key={c.value} value={c.value}>{t(c.label)}</option>
          ))}
        </select>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${dragging ? "border-primary bg-secondary" : "hover:bg-muted"}`}
      >
        <UploadCloud className="size-9 text-primary" />
        <p className="font-semibold">{upload.isPending ? t("جاري الرفع...") : t("اسحبي الملف هنا أو اضغطي للاختيار")}</p>
        <p className="text-xs text-muted-foreground">{t("صور PNG/JPG/WebP أو PDF حتى 10 ميجابايت")}</p>
        <input ref={inputRef} type="file" hidden accept={ALLOWED_TYPES.join(",")} onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
      </div>

      <div className="mt-5">
        {files.isPending ? (
          <DataLoading />
        ) : files.isError ? (
          <DataError onRetry={() => void files.refetch()} />
        ) : files.data.length === 0 ? (
          <DataEmpty message="لا توجد ملفات بعد." />
        ) : (
          <ul className="space-y-2">
            {files.data.map((f) => {
              const Icon = f.mime_type?.startsWith("image/") ? ImageIcon : FileText;
              return (
                <li key={f.id} className="flex items-center gap-3 rounded-xl bg-muted p-3">
                  <Icon className="size-9 shrink-0 rounded-lg bg-card p-2 text-primary" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold" dir="auto">{f.file_name}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Pill>{t(categories.find((c) => c.value === f.category)?.label ?? f.category)}</Pill>
                      <span>{formatSize(f.size_bytes)}</span>
                      <span>{new Date(f.created_at).toLocaleDateString(language === "ar" ? "ar-EG" : "en-GB")}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => void open(f)} aria-label={t("عرض")} className="rounded-lg border bg-card p-2 hover:bg-accent">
                    <ExternalLink className="size-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => remove.mutate(f)}
                      disabled={remove.isPending}
                      aria-label={t("حذف")}
                      className="rounded-lg border bg-card p-2 text-destructive hover:bg-accent"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Panel>
  );
}
