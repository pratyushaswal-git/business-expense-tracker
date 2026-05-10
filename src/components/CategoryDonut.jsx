import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { fmtCurrency } from '../lib/period.js';

export const DONUT_COLORS = [
  '#f59e0b', // amber
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
  '#06b6d4', // cyan
  '#64748b', // slate (Other)
];

export default function CategoryDonut({ data }) {
  if (!data.length) {
    return (
      <div className="text-sm text-slate-500 h-[260px] flex items-center justify-center">
        No expenses this month yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="h-[220px] w-full sm:w-[220px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [fmtCurrency(value), name]}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full min-w-0 space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
            />
            <span className="text-slate-700 flex-1 truncate min-w-0" title={d.name}>
              {d.name}
            </span>
            <span
              className="tabular-nums text-slate-900 font-medium whitespace-nowrap shrink-0"
              title={fmtCurrency(d.value)}
            >
              {fmtCurrency(d.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
