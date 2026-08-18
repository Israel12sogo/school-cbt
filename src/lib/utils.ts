export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr.endsWith("Z") ? dateStr : dateStr + "Z");
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function scoreColor(percentage: number): string {
  if (percentage >= 70) return "text-green-700 bg-green-50";
  if (percentage >= 50) return "text-amber-700 bg-amber-50";
  return "text-red-700 bg-red-50";
}
