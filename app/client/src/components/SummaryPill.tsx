// One indicator of a summary: <SummaryPill value={6} label="références" /> shows "6 références".
export default function SummaryPill({
  value,
  label,
}: {
  value: number | string;
  label: string;
}) {
  return (
    <span className="summary-pill">
      <strong>{value}</strong> {label}
    </span>
  );
}
