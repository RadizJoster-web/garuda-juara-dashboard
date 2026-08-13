export function DataTable({
  rows,
}: {
  rows: Array<{ id: number; title: string; status: string; author: string }>;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-950/80 text-slate-300">
          <tr>
            <th className="px-4 py-3">Judul</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Author</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-slate-800">
              <td className="px-4 py-3 text-white">{row.title}</td>
              <td className="px-4 py-3 text-slate-300">{row.status}</td>
              <td className="px-4 py-3 text-slate-300">{row.author}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
