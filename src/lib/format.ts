const TZ = "Africa/Lagos";

/** ₦ with thousands separators. Money is always integer kobo. */
export function formatNaira(kobo: number | null | undefined): string {
  if (kobo === null || kobo === undefined || Number.isNaN(kobo)) return "—";
  const negative = kobo < 0;
  const abs = Math.abs(Math.round(kobo));
  const naira = Math.floor(abs / 100);
  const k = abs % 100;
  const whole = naira.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "−" : ""}₦${whole}${k ? `.${String(k).padStart(2, "0")}` : ""}`;
}

/** Parse a naira amount typed by a person ("12,500.50") into integer kobo. Returns null if invalid. */
export function nairaToKobo(input: string | number): number | null {
  const s = String(input).replace(/[₦,\s]/g, "");
  if (s === "" || !/^\d+(\.\d{0,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  return Number(whole) * 100 + Number((frac + "00").slice(0, 2));
}

export function koboToNairaInput(kobo: number): string {
  const naira = Math.floor(kobo / 100);
  const k = kobo % 100;
  return k ? `${naira}.${String(k).padStart(2, "0")}` : String(naira);
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

/** Date and time in Lagos (WAT). */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : `${dateTimeFmt.format(d)} WAT`;
}

/** Today's date in Lagos as YYYY-MM-DD (for <input type="date"> minimums). */
export function todayInLagos(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return parts; // en-CA formats as YYYY-MM-DD
}

/** A YYYY-MM-DD date picked in a form, as an ISO instant at the end of that day in Lagos (UTC+1). */
export function lagosDateToIso(date: string): string {
  return new Date(`${date}T23:59:00+01:00`).toISOString();
}

/** An ISO instant as YYYY-MM-DD in Lagos (to pre-fill date inputs). */
export function isoToLagosDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function pluralise(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
}
