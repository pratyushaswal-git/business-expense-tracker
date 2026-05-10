import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { fmtCurrency } from '../lib/period.js';

const COLORS = ['#0f172a', '#1e40af', '#0e7490', '#15803d', '#a16207', '#9333ea', '#475569'];

export default function CategoryDonut({ data }) {
  if (!data.length) {
    return (
      <div className="text-sm text-slate-500 h-[220px] flex items-center justify-center">
        No expenses this month yet.
      </div>
    );
  }

  return (
    <div className="h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={50}
            outerRadius={85}
            paddingAngle={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [fmtCurrency(value), name]}
            contentStyle={{ fontSize: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
