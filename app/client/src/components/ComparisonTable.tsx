export type ComparisonRow = {
  field: string;
  current: string;
  proposed: string;
};

// What a request for modification changes: one highlighted line per field, the proposed value in bold white
export default function ComparisonTable({
  label,
  rows,
}: {
  // Names the table for screen readers
  label: string;
  rows: ComparisonRow[];
}) {
  return (
    <div className="comparison">
      <table className="comparison__table" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Champ</th>
            <th scope="col">Valeur actuelle</th>
            <th scope="col">Valeur proposée</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.field} className="comparison__row">
              <th scope="row">{row.field}</th>
              <td>{row.current}</td>
              <td className="comparison__proposed">{row.proposed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
