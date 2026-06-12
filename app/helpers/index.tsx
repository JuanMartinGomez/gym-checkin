function toDate(ts: any): Date | null {
  if (!ts) return null;
  // Firestore Timestamp tiene toDate()
  if (typeof ts?.toDate === "function") return ts.toDate();
  // por si ya es Date
  if (ts instanceof Date) return ts;
  return null;
}

export function daysLeftFrom(end: any): number | null {
  const d = toDate(end);
  if (!d) return null;
  const ms = d.getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

type StatusColor = "green" | "yellow" | "red" | "none";

function getMonthlyStatusColor(daysLeft: number): StatusColor {
  if (daysLeft < 0) return "red";
  if (daysLeft <= 7) return "yellow"; // 1 día a 1 semana
  return "green"; // 1 semana o más
}
