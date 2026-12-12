"use client";

import { useId, useState, type ChangeEvent } from "react";
import { Badge } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { MOCK_MODE, attachmentDownloadUrl, errorMessage } from "@/lib/api/client";
import type { Attachment } from "@/lib/api/types";
import { formatBytes, formatDate } from "@/lib/format";

const MAX_BYTES = 25 * 1024 * 1024;
const ACCEPT = ".pdf,.docx,.doc,.xlsx,.xls,.csv,.sav,.dta,.txt,.zip,.png,.jpg,.jpeg";
const KIND_LABEL: Record<Attachment["kind"], string> = { brief: "Brief", deliverable: "Deliverable", agreement: "Agreement", invoice: "Invoice", other: "Other" };

async function mockDownload(a: Attachment) {
  const { mockFetch } = await import("@/lib/api/mock/server");
  const res = await mockFetch("GET", attachmentDownloadUrl(a.id), undefined);
  if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "Download failed.");
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = `${a.fileName}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function Attachments({
  requestId,
  attachments,
  canUpload,
  staff = false,
  onChanged,
}: {
  requestId: string;
  attachments: Attachment[];
  canUpload: boolean;
  staff?: boolean;
  onChanged: () => void;
}) {
  const id = useId();
  const [kind, setKind] = useState<Attachment["kind"]>(staff ? "deliverable" : "brief");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    const tooBig = files.find((f) => f.size > MAX_BYTES);
    if (tooBig) {
      setNote({ ok: false, text: `${tooBig.name} is larger than 25 MB.` });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      for (const f of files) await api.requests.upload(requestId, f, kind);
      setNote({ ok: true, text: files.length === 1 ? "Uploaded. It will be available once the virus scan finishes." : `${files.length} files uploaded. They'll be available once scanned.` });
      onChanged();
    } catch (err) {
      setNote({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {attachments.length ? (
        <ul className="files">
          {[...attachments]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((a) => {
              const ready = a.scanStatus === "clean" || a.scanStatus === "skipped";
              return (
                <li key={a.id}>
                  <span>
                    <span className="files__name">{a.fileName}</span>
                    <br />
                    <span className="files__meta">
                      {KIND_LABEL[a.kind]} · {formatBytes(a.sizeBytes)} · {a.uploadedBy} · {formatDate(a.createdAt)}
                    </span>
                  </span>
                  {ready ? (
                    MOCK_MODE ? (
                      <button type="button" className="btn btn--ghost" style={{ minHeight: 44, padding: "8px 14px" }} onClick={() => mockDownload(a).catch((err) => setNote({ ok: false, text: errorMessage(err) }))}>
                        Download<span className="sr-only"> {a.fileName}</span>
                      </button>
                    ) : (
                      <a className="btn btn--ghost" style={{ minHeight: 44, padding: "8px 14px" }} href={attachmentDownloadUrl(a.id)} download>
                        Download<span className="sr-only"> {a.fileName}</span>
                      </a>
                    )
                  ) : a.scanStatus === "pending" ? (
                    <Badge tone="neutral">Scanning</Badge>
                  ) : (
                    <Badge tone="alert">Blocked: failed virus scan</Badge>
                  )}
                </li>
              );
            })}
        </ul>
      ) : (
        <p className="muted" style={{ margin: 0 }}>No files yet.</p>
      )}

      {canUpload && (
        <div className="dropzone">
          {staff && (
            <div className="field" style={{ width: "100%", maxWidth: 260 }}>
              <label htmlFor={`${id}-kind`}>File type</label>
              <select id={`${id}-kind`} className="input" value={kind} onChange={(e) => setKind(e.target.value as Attachment["kind"])}>
                <option value="deliverable">Deliverable</option>
                <option value="brief">Brief</option>
                <option value="other">Other</option>
              </select>
            </div>
          )}
          <label htmlFor={`${id}-file`} style={{ fontWeight: 700 }}>
            {staff ? "Upload a file" : "Add documents"}
          </label>
          <input id={`${id}-file`} type="file" multiple accept={ACCEPT} onChange={upload} disabled={busy} style={{ maxWidth: "100%" }} />
          <p className="field-help">Up to 25 MB each. Files are virus-scanned before anyone can download them.</p>
          {busy && <p className="field-help" role="status">Uploading…</p>}
        </div>
      )}
      {note && (
        <p className={`form-note ${note.ok ? "form-note--ok" : "form-note--error"}`} role={note.ok ? "status" : "alert"} style={{ marginTop: 12 }}>
          {note.text}
        </p>
      )}
    </div>
  );
}
