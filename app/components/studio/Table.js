"use client";
import { Empty } from "./ui";

// columns: [heading, (row) => cell]
export default function Table({ columns, rows, empty }) {
  if (!rows.length) return <Empty title={empty} />;
  return (
    <div className="overflow-x-auto rounded-2xl bg-studio-card" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead><tr className="border-b border-white/10 text-xs text-white/55">{columns.map(([name]) => <th key={name} scope="col" className="px-5 py-4 font-medium">{name}</th>)}</tr></thead>
        <tbody className="divide-y divide-white/10">{rows.map((row) => <tr key={row.id} className="transition-colors hover:bg-white/[0.03]">{columns.map(([name, cell]) => <td key={name} className="max-w-72 px-5 py-4 align-middle [overflow-wrap:anywhere]">{cell(row)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
