export const SQFT_PER_CENT = 435.6;

export function centsToSqft(cents: number): number {
  return Math.round(cents * SQFT_PER_CENT * 100) / 100;
}

export function sqftToCents(sqft: number): number {
  return Math.round((sqft / SQFT_PER_CENT) * 100) / 100;
}

export function formatPaiseToInr(paise: number | bigint, includeDecimals = false): string {
  const rupees = Number(paise) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: includeDecimals ? 2 : 0,
    minimumFractionDigits: includeDecimals ? 2 : 0,
  }).format(rupees);
}

export function formatRupeesToInr(rupees: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(rupees));
}

export function formatIstDateTime(input: Date | string | null | undefined): string {
  if (!input) return "—";
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date) + " IST";
}

export function formatIstDate(input: Date | string | null | undefined): string {
  if (!input) return "—";
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function extractLast10Digits(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function maskMobile(mobile: string): string {
  const digits = extractLast10Digits(mobile);
  if (digits.length < 10) return "******";
  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export const PLACEHOLDER_GUARD_TOKEN = "[PLACEHOLDER — NOT VERIFIED]";

export const BANNED_PROMOTIONAL_TERMS = [
  "free",
  "discount",
  "offer",
  "cashback",
  "gift",
  "guarantee",
  "guaranteed",
  "no.1",
  "best",
  "lowest price",
  "limited plots",
  "hurry",
  "assured return",
  "appreciation guarantee",
];

export function findComplianceIssues(text: string, allowEmiMention = false): string[] {
  const issues: string[] = [];
  const lower = text.toLowerCase();

  if (text.includes(PLACEHOLDER_GUARD_TOKEN)) {
    issues.push(`Contains unverified guard marker: ${PLACEHOLDER_GUARD_TOKEN}`);
  }

  for (const term of BANNED_PROMOTIONAL_TERMS) {
    const regex = new RegExp(`\\b${term.replace(".", "\\.")}\\b`, "i");
    if (regex.test(lower)) {
      issues.push(`Banned promotional term detected ("${term}") per RERA/PRD Section 14`);
    }
  }

  if (!allowEmiMention && /\bemi\b/i.test(lower)) {
    issues.push(`"EMI" may appear only inside the Loan Estimate Calculator (PRD Section 14)`);
  }

  return issues;
}

export function buildWhatsAppLink(whatsappDigits: string, prefillText: string): string {
  const cleanNumber = whatsappDigits.replace(/\D/g, "");
  const normalized = cleanNumber.startsWith("91") ? cleanNumber : `91${extractLast10Digits(cleanNumber)}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(prefillText)}`;
}

export function generateReferenceCode(prefix: string, numericSeed?: number): string {
  const year = new Date().getFullYear();
  const suffix = String(numericSeed ?? Math.floor(10000 + Math.random() * 89999)).padStart(5, "0");
  return `${prefix}-${year}-${suffix}`;
}
