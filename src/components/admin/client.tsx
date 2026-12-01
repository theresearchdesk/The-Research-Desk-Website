"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createContext, useActionState, useContext, useEffect, useId, useRef, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { initialResult, type ActionResult } from "@/lib/admin/result";
import { listMediaAction, previewMarkdownAction, registerMediaAction, type MediaItem } from "@/lib/admin/media-actions";
import { setStatusAction } from "@/lib/admin/status-actions";
import { browserClient } from "@/lib/supabase/browser";
import { cx, slugify } from "@/lib/utils";

type FormAction = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

const PendingCtx = createContext(false);

// ── Form wrapper with result banner ─────────────────────────────────────────
export function ActionForm({
  action,
  children,
  className,
  redirectOnCreate,
  resetOnSuccess,
}: {
  action: FormAction;
  children: React.ReactNode;
  className?: string;
  /** e.g. "/admin-site/case-studies/" — navigates to `${prefix}${id}` after a successful create. */
  redirectOnCreate?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, initialResult);
  const [, startTransition] = useTransition();
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [invalid, setInvalid] = useState("");

  // Native validation stops the submit silently when the bad field is off-screen
  // or hidden (e.g. Markdown preview). Name the first offending field instead.
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    let first = true;
    const onInvalid = (e: Event) => {
      if (!first) return;
      first = false;
      queueMicrotask(() => (first = true));
      const el = e.target as HTMLInputElement;
      const label = el.labels?.[0]?.textContent?.trim() || el.getAttribute("aria-label") || el.name;
      setInvalid(`${label}: ${el.validationMessage}`);
    };
    form.addEventListener("invalid", onInvalid, true);
    return () => form.removeEventListener("invalid", onInvalid, true);
  }, []);

  useEffect(() => {
    if (!state.ok) return;
    if (redirectOnCreate && state.id) {
      window.dispatchEvent(new Event("trd:navigate"));
      router.push(`${redirectOnCreate}${state.id}?saved=1`);
    }
    else router.refresh();
    if (resetOnSuccess) ref.current?.reset();
  }, [state, redirectOnCreate, resetOnSuccess, router]);

  // Submit manually so React doesn't auto-reset uncontrolled fields to stale defaults after saving.
  return (
    <form
      ref={ref}
      className={className}
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        setInvalid("");
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => formAction(fd));
      }}
    >
      <PendingCtx.Provider value={pending}>{children}</PendingCtx.Provider>
      <div className="sticky bottom-4 z-20 [&>div]:shadow-lg [&>div]:bg-paper">
        {invalid ? <ResultBanner state={{ ok: false, message: `Check this field before saving — ${invalid}` }} /> : <ResultBanner state={state} />}
      </div>
    </form>
  );
}

export function ResultBanner({ state }: { state: ActionResult }) {
  if (!state.message) return null;
  return (
    <div role={state.ok ? "status" : "alert"} className={cx("mt-4 rounded-sm border-l-2 px-4 py-3 text-[0.92rem]", state.ok ? "border-signal bg-signal/5 text-ink" : "border-alert bg-alert/5 text-ink")}>
      {state.message}
      {state.errors && (
        <ul className="mt-1 list-disc pl-5 text-[0.88rem] text-ink-2">
          {Object.entries(state.errors).map(([k, v]) => (
            <li key={k}>
              <span className="font-mono text-[0.8rem]">{k}</span>: {v}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SubmitButton({ children = "Save", variant = "primary", className }: { children?: React.ReactNode; variant?: "primary" | "secondary" | "danger"; className?: string }) {
  const status = useFormStatus();
  const ctxPending = useContext(PendingCtx);
  const pending = status.pending || ctxPending;
  return (
    <button
      type="submit"
      disabled={pending}
      className={cx(
        "btn py-2.5 text-[0.88rem] disabled:opacity-60",
        variant === "primary" && "btn-navy",
        variant === "secondary" && "btn-line-dark",
        variant === "danger" && "border border-alert/40 text-alert hover:bg-alert hover:text-white",
        className,
      )}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

/** Two-step destructive action, no browser dialogs. */
export function DeleteButton({ action, id, label = "Delete", redirectTo, fields }: { action: FormAction; id: string; label?: string; redirectTo?: string; fields?: Record<string, string> }) {
  const [armed, setArmed] = useState(false);
  const [state, formAction] = useActionState(action, initialResult);
  const router = useRouter();
  useEffect(() => {
    if (state.ok) {
      if (redirectTo) {
        window.dispatchEvent(new Event("trd:navigate"));
        router.push(redirectTo);
      }
      else router.refresh();
    }
  }, [state, redirectTo, router]);
  return (
    <form action={formAction} className="inline-flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      {fields && Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {armed ? (
        <>
          <SubmitButton variant="danger">Confirm {label.toLowerCase()}</SubmitButton>
          <button type="button" onClick={() => setArmed(false)} className="text-[0.85rem] text-ink-3 underline">
            Cancel
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setArmed(true)} className="btn border border-paper-line py-2.5 text-[0.88rem] text-ink-3 hover:border-alert hover:text-alert">
          {label}
        </button>
      )}
      {!state.ok && state.message && <span className="text-[0.85rem] text-alert">{state.message}</span>}
    </form>
  );
}

/** Small inline form (e.g. reorder, toggle) that refreshes the page after running. */
export function InlineAction({ action, fields, children, title }: { action: FormAction; fields: Record<string, string>; children: React.ReactNode; title?: string }) {
  const [state, formAction] = useActionState(action, initialResult);
  const router = useRouter();
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);
  return (
    <form action={formAction} className="inline">
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" title={title} aria-label={title} className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-sm px-1.5 py-1 font-mono text-[0.8rem] text-ink-3 hover:bg-paper-2 hover:text-ink">
        {children}
      </button>
    </form>
  );
}

// ── Slug input that can derive from a title field ───────────────────────────
export function SlugInput({ name = "slug", defaultValue = "", sourceId, prefix }: { name?: string; defaultValue?: string; sourceId: string; prefix: string }) {
  const [value, setValue] = useState(defaultValue);
  const id = useId();
  // New items: keep the slug in step with the title until someone edits it by hand.
  const [auto, setAuto] = useState(!defaultValue);
  useEffect(() => {
    if (!auto) return;
    const src = document.getElementById(sourceId) as HTMLInputElement | null;
    if (!src) return;
    const sync = () => setValue(slugify(src.value));
    src.addEventListener("input", sync);
    return () => src.removeEventListener("input", sync);
  }, [auto, sourceId]);
  return (
    <div>
      <label htmlFor={id} className="label mb-2 block text-ink-2">
        URL slug
      </label>
      <div className="flex items-stretch">
        <span className="hidden items-center rounded-l-sm border border-r-0 border-paper-line bg-paper-2 px-3 font-mono text-[0.8rem] text-ink-3 sm:flex">{prefix}</span>
        <input
          id={id}
          name={name}
          value={value}
          onChange={(e) => {
            setAuto(false);
            setValue(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
          }}
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          className="block w-full border border-white/40 bg-navy-950 px-3 py-2.5 font-mono text-[0.9rem] text-ink focus:border-accent sm:rounded-none"
        />
        <button
          type="button"
          onClick={() => {
            const src = document.getElementById(sourceId) as HTMLInputElement | null;
            if (src?.value) setValue(slugify(src.value));
          }}
          className="rounded-r-sm border border-l-0 border-paper-line bg-paper-2 px-3 text-[0.82rem] text-ink-2 hover:bg-paper-3"
        >
          From title
        </button>
      </div>
      <p className="mt-1.5 text-[0.82rem] text-ink-3">Changing the slug of a published page breaks existing links to it.</p>
    </div>
  );
}

// ── Markdown with server-rendered preview ───────────────────────────────────
export function MarkdownField({ label, name, defaultValue = "", rows = 10, hint }: { label: string; name: string; defaultValue?: string; rows?: number; hint?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [html, setHtml] = useState("");
  const [pending, start] = useTransition();
  const id = useId();
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="label text-ink-2">
          {label}
        </label>
        <div className="flex gap-1 text-[0.78rem]" role="group" aria-label={`${label} view`}>
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => {
                setTab(t);
                if (t === "preview") start(async () => setHtml(await previewMarkdownAction(value)));
              }}
              className={cx("rounded-sm px-2.5 py-1 font-mono uppercase tracking-wider", tab === t ? "bg-ink text-paper" : "text-ink-3 hover:bg-paper-2")}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <textarea
        id={id}
        name={name}
        rows={rows}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={cx(
          "block w-full rounded-sm border border-white/40 bg-navy-950 px-3 py-2.5 font-mono text-[0.88rem] leading-relaxed text-ink focus:border-accent",
          tab === "preview" && "hidden",
        )}
      />
      {tab === "preview" && (
        <div className="min-h-32 rounded-sm border border-paper-line bg-paper p-5">
          {pending ? <p className="text-ink-3">Rendering…</p> : html ? <div className="prose-trd" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-ink-3">Nothing to preview.</p>}
        </div>
      )}
      <p className="mt-1.5 text-[0.82rem] text-ink-3">{hint ?? "Markdown: ## heading, **bold**, - list, [link](https://…), ![alt](image-url)."}</p>
    </div>
  );
}

// ── Media library: uploader + picker ────────────────────────────────────────
async function readDims(file: File): Promise<{ width: number | null; height: number | null }> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return { width: null, height: null };
  try {
    const bmp = await createImageBitmap(file);
    const d = { width: bmp.width, height: bmp.height };
    bmp.close();
    return d;
  } catch {
    return { width: null, height: null };
  }
}

export function useUploader(onUploaded: (item: MediaItem) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(files: FileList | File[]) {
    setBusy(true);
    setError("");
    const supabase = browserClient();
    const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif", "application/pdf"];
    for (const file of Array.from(files)) {
      if (!ALLOWED.includes(file.type)) {
        setError(`${file.name}: only PNG, JPG, WebP, AVIF, GIF or PDF files can be uploaded.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError(`${file.name} is larger than 10 MB.`);
        continue;
      }
      const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
      const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "file";
      const now = new Date();
      const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${base}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const up = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
      if (up.error) {
        setError(`${file.name}: ${up.error.message}`);
        continue;
      }
      const dims = await readDims(file);
      const res = await registerMediaAction({ path, mime_type: file.type || "application/octet-stream", size_bytes: file.size, ...dims, alt: "" });
      if (res.ok && res.item) onUploaded(res.item);
      else setError(res.message);
    }
    setBusy(false);
  }
  return { upload, busy, error };
}

export function UploadDropzone({ onUploaded, compact }: { onUploaded?: (item: MediaItem) => void; compact?: boolean }) {
  const router = useRouter();
  const [over, setOver] = useState(false);
  const { upload, busy, error } = useUploader((item) => {
    onUploaded?.(item);
    if (!onUploaded) router.refresh();
  });
  const id = useId();
  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
        }}
        className={cx(
          "flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed text-center transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
          compact ? "px-4 py-5" : "px-6 py-10",
          over ? "border-ink bg-paper-2" : "border-white/40 hover:border-white/60",
        )}
      >
        <span className="font-display text-[1.1rem] text-ink">{busy ? "Uploading…" : "Drop images here or click to upload"}</span>
        <span className="mt-1 text-[0.82rem] text-ink-3">PNG, JPG, WebP, AVIF, GIF or PDF · up to 10 MB each</span>
        <input id={id} type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif,image/gif,application/pdf" className="sr-only" onChange={(e) => e.target.files && upload(e.target.files)} />
      </label>
      {error && <p className="mt-2 text-[0.85rem] text-alert">{error}</p>}
    </div>
  );
}

function MediaThumb({ m, className }: { m: Pick<MediaItem, "url" | "alt" | "mime_type" | "path">; className?: string }) {
  if (!m.mime_type.startsWith("image/")) {
    return <div className={cx("flex items-center justify-center bg-paper-2 font-mono text-[0.7rem] text-ink-3", className)}>{m.path.split(".").pop()?.toUpperCase()}</div>;
  }
  return <Image src={m.url} alt={m.alt} width={320} height={200} className={cx("object-cover", className)} unoptimized={m.mime_type === "image/svg+xml"} />;
}

function MediaBrowser({ onPick, onClose, multiple, selected }: { onPick: (items: MediaItem[]) => void; onClose: () => void; multiple?: boolean; selected: string[] }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<MediaItem[]>([]);
  const [loading, start] = useTransition();
  useEffect(() => {
    start(async () => setItems(await listMediaAction("")));
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const search = () => start(async () => setItems(await listMediaAction(q)));

  // Modal focus management: focus moves into the dialog, Tab stays inside it,
  // and focus returns to the button that opened it.
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>("input, button")?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const els = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([type="hidden"]), [href], [tabindex]:not([tabindex="-1"])')].filter(
        (el) => el.offsetParent !== null || el.matches("input[type=file]"),
      );
      const first = els[0];
      const last = els[els.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      opener?.focus?.();
    };
  }, []);

  const toggle = (m: MediaItem) => {
    if (!multiple) return onPick([m]);
    setPicked((p) => (p.some((x) => x.id === m.id) ? p.filter((x) => x.id !== m.id) : [...p, m]));
  };

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Media library" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col rounded-sm bg-paper shadow-2xl">
        <div className="flex items-center gap-3 border-b border-paper-line p-4">
          <h2 className="font-display text-xl text-ink">Media library</h2>
          {/* Not a <form>: this dialog is rendered inside the page's editing form, and forms can't be nested. */}
          <div role="search" className="ml-auto flex gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault(); // stop Enter from submitting the page's form
                  search();
                }
              }}
              placeholder="Search alt text or filename"
              aria-label="Search media"
              className="rounded-sm border border-white/40 bg-navy-950 px-3 py-2 text-sm"
            />
            <button type="button" onClick={search} className="btn btn-line-dark py-2 text-sm">
              Search
            </button>
          </div>
          <button type="button" onClick={onClose} className="px-2 text-2xl leading-none text-ink-3 hover:text-ink" aria-label="Close">
            ×
          </button>
        </div>
        <div className="overflow-y-auto p-4">
          <UploadDropzone compact onUploaded={(item) => setItems((xs) => [item, ...xs])} />
          {loading && <p className="mt-4 text-sm text-ink-3">Loading…</p>}
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {items.map((m) => {
              const on = picked.some((x) => x.id === m.id) || selected.includes(m.id);
              return (
                <li key={m.id}>
                  <button type="button" onClick={() => toggle(m)} aria-pressed={multiple ? on : undefined} className={cx("block w-full overflow-hidden rounded-sm border-2 text-left", on ? "border-gold" : "border-transparent hover:border-paper-line")}>
                    <MediaThumb m={m} className="aspect-[16/10] w-full" />
                    <span className="block truncate px-1 py-1 text-[0.75rem] text-ink-3">{m.alt || m.path.split("/").pop()}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {multiple && (
          <div className="flex items-center justify-end gap-3 border-t border-paper-line p-4">
            <span className="text-sm text-ink-3">{picked.length} selected</span>
            <button type="button" onClick={() => onPick(picked)} className="btn btn-navy py-2 text-sm" disabled={!picked.length}>
              Add selected
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export interface PickedMedia {
  id: string;
  url: string;
  alt: string;
  path: string;
  mime_type: string;
}

/** Single media reference stored in a hidden input `name` (media id). */
export function MediaPicker({ label, name, initial, hint }: { label: string; name: string; initial?: PickedMedia | null; hint?: string }) {
  const [value, setValue] = useState<PickedMedia | null>(initial ?? null);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="label mb-2 text-ink-2">{label}</p>
      <input type="hidden" name={name} value={value?.id ?? ""} />
      <div className="flex items-start gap-4">
        <div className="w-44 shrink-0 overflow-hidden rounded-sm border border-paper-line bg-paper-2">
          {value ? <MediaThumb m={value} className="aspect-[16/10] w-full" /> : <div className="vellum-grid aspect-[16/10] w-full" />}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-line-dark py-2 text-[0.85rem]">
            {value ? "Replace" : "Choose image"}
          </button>
          {value && (
            <button type="button" onClick={() => setValue(null)} className="text-left text-[0.82rem] text-ink-3 underline hover:text-alert">
              Remove
            </button>
          )}
        </div>
      </div>
      {hint && <p className="mt-1.5 text-[0.82rem] text-ink-3">{hint}</p>}
      {open && (
        <MediaBrowser
          selected={value ? [value.id] : []}
          onClose={() => setOpen(false)}
          onPick={([m]) => {
            if (m) setValue(m);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

export interface GalleryRow {
  media: PickedMedia;
  caption: string;
  device?: string;
}

/** Ordered gallery serialised as JSON in hidden input `name`. */
export function GalleryEditor({ name, initial, withDevice }: { name: string; initial: GalleryRow[]; withDevice?: boolean }) {
  const [rows, setRows] = useState<GalleryRow[]>(initial);
  const [open, setOpen] = useState(false);
  const move = (i: number, d: -1 | 1) =>
    setRows((r) => {
      const n = [...r];
      const j = i + d;
      if (j < 0 || j >= n.length) return r;
      [n[i], n[j]] = [n[j]!, n[i]!];
      return n;
    });
  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => ({ media_id: r.media.id, caption: r.caption, device: r.device ?? "desktop" })))} />
      <div className="mb-3 flex items-center justify-between">
        <p className="label text-ink-2">Screenshots ({rows.length})</p>
        <button type="button" onClick={() => setOpen(true)} className="btn btn-line-dark py-2 text-[0.85rem]">
          Add images
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-sm border border-dashed border-paper-line p-6 text-center text-[0.9rem] text-ink-3">No screenshots yet.</p>
      ) : (
        <ol className="space-y-3">
          {rows.map((r, i) => (
            <li key={`${r.media.id}-${i}`} className="flex flex-wrap items-center gap-4 rounded-sm border border-white/10 bg-navy-950 p-3">
              <MediaThumb m={r.media} className="aspect-[16/10] w-32 rounded-sm" />
              <input
                value={r.caption}
                onChange={(e) => setRows((xs) => xs.map((x, k) => (k === i ? { ...x, caption: e.target.value } : x)))}
                placeholder="Caption (shown under the image)"
                aria-label={`Caption for image ${i + 1}`}
                className="min-w-48 flex-1 rounded-sm border border-paper-line px-3 py-2 text-[0.9rem]"
              />
              {withDevice && (
                <select
                  value={r.device ?? "desktop"}
                  onChange={(e) => setRows((xs) => xs.map((x, k) => (k === i ? { ...x, device: e.target.value } : x)))}
                  className="rounded-sm border border-paper-line px-2 py-2 text-[0.85rem]"
                  aria-label="Device"
                >
                  <option value="desktop">Desktop</option>
                  <option value="mobile">Mobile</option>
                  <option value="detail">Detail</option>
                </select>
              )}
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} className="min-h-7 min-w-7 rounded-sm px-2 py-1 text-ink-3 hover:bg-paper-2" aria-label="Move up">
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} className="min-h-7 min-w-7 rounded-sm px-2 py-1 text-ink-3 hover:bg-paper-2" aria-label="Move down">
                  ↓
                </button>
                <button type="button" onClick={() => setRows((xs) => xs.filter((_, k) => k !== i))} className="rounded-sm px-2 py-1 text-ink-3 hover:text-alert" aria-label="Remove">
                  ×
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      {open && (
        <MediaBrowser
          multiple
          selected={[]}
          onClose={() => setOpen(false)}
          onPick={(items) => {
            setRows((xs) => [...xs, ...items.map((m) => ({ media: m, caption: m.caption ?? "", device: "desktop" }))]);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Editable list of objects with fixed string columns, serialised as JSON. */
export function RowsEditor({ name, label, columns, initial, hint }: { name: string; label: string; columns: Array<{ key: string; label: string; wide?: boolean }>; initial: Array<Record<string, string>>; hint?: string }) {
  const [rows, setRows] = useState<Array<Record<string, string>>>(initial);
  const blank = () => Object.fromEntries(columns.map((c) => [c.key, ""]));
  return (
    <fieldset>
      <legend className="label mb-2 block text-ink-2">{label}</legend>
      <input type="hidden" name={name} value={JSON.stringify(rows.filter((r) => Object.values(r).some((v) => v.trim())))} />
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex flex-wrap items-start gap-2">
            {columns.map((c) => (
              <textarea
                key={c.key}
                rows={c.wide ? 2 : 1}
                value={r[c.key] ?? ""}
                placeholder={c.label}
                aria-label={`${c.label} ${i + 1}`}
                onChange={(e) => setRows((xs) => xs.map((x, k) => (k === i ? { ...x, [c.key]: e.target.value } : x)))}
                className={cx("min-w-40 flex-1 resize-y rounded-sm border border-white/40 bg-navy-950 px-3 py-2 text-[0.9rem]", c.wide && "basis-full sm:basis-auto sm:flex-[2]")}
              />
            ))}
            <button type="button" onClick={() => setRows((xs) => xs.filter((_, k) => k !== i))} className="px-2 py-2 text-ink-3 hover:text-alert" aria-label={`Remove row ${i + 1}`}>
              ×
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows((xs) => [...xs, blank()])} className="mt-3 text-[0.85rem] text-ink underline">
        + Add row
      </button>
      {hint && <p className="mt-1.5 text-[0.82rem] text-ink-3">{hint}</p>}
    </fieldset>
  );
}

// ── Inline status switcher for list pages ───────────────────────────────────
const STATUS_TONE: Record<string, string> = {
  published: "border-signal/40 bg-signal/10 text-signal",
  draft: "border-paper-line bg-paper-2 text-ink-2",
  archived: "border-white/10 bg-white/5 text-ink-3",
};

/** Status dropdown that saves on change, with the same publish checks as the edit form. */
export function StatusSelect({ kind, id, status, label }: { kind: "case_study" | "website" | "post"; id: string; status: string; label: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  // Keep in step when the server sends a fresh value after a refresh.
  const [last, setLast] = useState(status);
  if (status !== last) {
    setLast(status);
    setValue(status);
  }
  return (
    <div className="inline-flex flex-col items-start gap-1">
      <div className="relative inline-flex items-center">
        <select
          aria-label={`Status of ${label}`}
          value={value}
          disabled={pending}
          onChange={(e) => {
            const next = e.target.value;
            const prev = value;
            setValue(next);
            setError("");
            const fd = new FormData();
            fd.set("kind", kind);
            fd.set("id", id);
            fd.set("status", next);
            start(async () => {
              const res = await setStatusAction(initialResult, fd);
              if (res.ok) router.refresh();
              else {
                setValue(prev);
                setError(res.message);
              }
            });
          }}
          className={cx(
            "cursor-pointer appearance-none rounded-sm border py-1 pl-2.5 pr-7 font-mono text-[0.7rem] uppercase tracking-[0.1em] transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-wait disabled:opacity-60",
            STATUS_TONE[value] ?? STATUS_TONE.draft,
          )}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-2 text-[0.6rem] opacity-70">
          {pending ? <Spinner className="h-3 w-3" /> : "▾"}
        </span>
      </div>
      {error && (
        <span role="alert" className="max-w-[14rem] text-[0.78rem] leading-snug text-alert">
          {error}
        </span>
      )}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("animate-spin", className ?? "h-4 w-4")} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
