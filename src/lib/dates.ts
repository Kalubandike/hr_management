const FR_LOCALE = "fr-FR";

// ---------------- HELPER: safe Date parsing ----------------
function parseDate(input: string | Date): Date | null {
  const date = input instanceof Date ? input : new Date(input);
  return isNaN(date.getTime()) ? null : date;
}

// ---------------- DATE ONLY ----------------
export function formatDate(input: string | Date): string {
  const date = parseDate(input);
  if (!date) return "-"; // fallback if invalid
  return new Intl.DateTimeFormat(FR_LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

// ---------------- DATE + TIME ----------------
export function formatDateWithTime(input: string | Date): string {
  const date = parseDate(input);
  if (!date) return "-";
  // date.setHours(date.getHours() + 2); // add 2 hours
  const formatted = new Intl.DateTimeFormat(FR_LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  // insert literal "à" between date and time
  const [datePart] = formatted.split(", ");
  return `${datePart}`;
}

// ---------------- AGE CALCULATION ----------------
export function calculateAge(input: string | Date): string {
  const birthDate = parseDate(input);
  if (!birthDate) return "-";
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const m = now.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) age--;
  return `${age} ans`;
}

// ---------------- YYYY-MM-DD FORMAT ----------------
export function formatDateRequest(input: string | Date): string {
  const date = parseDate(input);
  if (!date) return "-";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`; // YYYY-MM-DD (local)
}

// ---------------- MONTH + YEAR ----------------
export function formatMonthYear(input: string | Date): string {
  const date = parseDate(input);
  if (!date) return "-";
  return new Intl.DateTimeFormat(FR_LOCALE, {
    month: "long",
    year: "numeric",
  }).format(date);
}

// ---------------- TIME ONLY ----------------
export function formatTime(input: string): string {
  if (!input) return "-";
  const parts = input.split(":").map(Number);
  if (parts.length < 2) return "-";
  const [hours, minutes] = parts;
  if (isNaN(hours) || isNaN(minutes)) return "-";
  const date = new Date();
  date.setHours(hours, minutes);
  return new Intl.DateTimeFormat(FR_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
