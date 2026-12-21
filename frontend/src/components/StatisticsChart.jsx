import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { STATUS_STYLES } from '../utils/constants';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg shadow-slate-900/10">
      {label && <p className="mb-1 font-semibold text-slate-900">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.payload?.fill }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-slate-900 tabular-nums">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export const StatusDistributionChart = ({ data = [] }) => {
  const nonZero = data.filter((d) => d.count > 0);
  const hasData = nonZero.length > 0;

  if (!hasData) {
    return (
      <div className="flex h-[240px] items-center justify-center text-sm text-slate-400">
        Add applications to see status breakdown
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-[220px] w-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={nonZero}
              dataKey="count"
              nameKey="status"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={84}
              paddingAngle={3}
              stroke="none"
            >
              {nonZero.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={STATUS_STYLES[entry.status]?.hex || '#6366f1'}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid w-full grid-cols-2 gap-x-4 gap-y-2.5 sm:w-1/2 sm:grid-cols-1">
        {data.map((item) => (
          <div key={item.status} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-medium text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: STATUS_STYLES[item.status]?.hex || '#94a3b8' }}
              />
              {item.status}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MonthlyActivityChart = ({ data = [] }) => {
  const hasData = data.some((d) => d.count > 0);
  if (!hasData) {
    return (
      <div className="flex h-[240px] items-center justify-center text-sm text-slate-400">
        No monthly application activity recorded yet
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748b' }}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748b' }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
          <Bar
            dataKey="count"
            name="Applications"
            fill="#4f46e5"
            radius={[6, 6, 0, 0]}
            maxBarSize={38}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ApplicationTrendsChart = ({ data = [] }) => {
  const hasData = data.some((d) => d.count > 0 || d.interviews > 0 || d.offers > 0);
  if (!hasData) {
    return (
      <div className="flex h-[240px] items-center justify-center text-sm text-slate-400">
        Application trends will appear as you track progress
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="trendApps" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="trendInterviews" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0891b2" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748b' }}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748b' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            wrapperStyle={{ fontSize: '12px', paddingBottom: '8px' }}
          />
          <Area
            type="monotone"
            dataKey="count"
            name="Applied"
            stroke="#4f46e5"
            strokeWidth={2}
            fill="url(#trendApps)"
          />
          <Area
            type="monotone"
            dataKey="interviews"
            name="Interviews / Offers"
            stroke="#0891b2"
            strokeWidth={2}
            fill="url(#trendInterviews)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
