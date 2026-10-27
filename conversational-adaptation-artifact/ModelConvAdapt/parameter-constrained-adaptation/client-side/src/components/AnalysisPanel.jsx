
import { useMemo, useState } from 'react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';
import { useAnalysis } from '../contexts/AnalysisContext.jsx';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Tooltip, Legend
} from 'recharts';

const CATEGORY_PALETTE = [
  '#1f77b4','#ff7f0e','#2ca02c','#d62728','#9467bd',
  '#8c564b','#e377c2','#7f7f7f','#bcbd22','#17becf'
];

export default function AnalysisPanel({ styleOffset = 0 }) {
  const { currentStylesHistory } = useCurrentStyles();
  const idx = Math.max(0, currentStylesHistory.length - 1 + Number(styleOffset || 0));
  const currentStyles = currentStylesHistory[idx];

  const { latestResult, loading, error, runQuestion, metadata } = useAnalysis();
  const [q, setQ] = useState('Show spend by category in July 2025');

  const currencyFmt = useMemo(() => new Intl.NumberFormat('en-AU', { style: 'currency', currency: metadata?.currency || 'AUD' }), [metadata]);

  const Card = ({ children }) => (
    <div className={`${currentStyles.background_colours.primary_colour} border border-gray-200 rounded-xl p-4`}>{children}</div>
  );

  const Chart = () => {
    const out = latestResult;
    if (!out?.chart) return null;
    const { kind, x, y, data } = out.chart;

    const uniqueX = Array.from(new Set((data || []).map(d => d[x])));
    const colorFor = (val) => CATEGORY_PALETTE[uniqueX.indexOf(val) % CATEGORY_PALETTE.length];

    if (kind === 'pie') return (
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey={y}
            nameKey={x}
            outerRadius={100}
            label={false}
            labelLine={false}
          >
            {data.map((d, i) => <Cell key={i} fill={colorFor(d[x])} />)}
          </Pie>
          <Tooltip formatter={(v)=>currencyFmt.format(v)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );

    if (kind === 'line') return (
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <XAxis dataKey={x}/>
          <YAxis tickFormatter={(v)=>currencyFmt.format(v)} />
          <Tooltip formatter={(v)=>currencyFmt.format(v)} />
          <Line type="monotone" dataKey={y} />
        </LineChart>
      </ResponsiveContainer>
    );

    if (kind === 'area') return (
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data}>
          <XAxis dataKey={x}/>
          <YAxis tickFormatter={(v)=>currencyFmt.format(v)} />
          <Tooltip formatter={(v)=>currencyFmt.format(v)} />
          <Area type="monotone" dataKey={y} />
        </AreaChart>
      </ResponsiveContainer>
    );

    return (
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <XAxis dataKey={x}/>
          <YAxis tickFormatter={(v)=>currencyFmt.format(v)} />
          <Tooltip formatter={(v)=>currencyFmt.format(v)} />
          <Bar dataKey={y} radius={[6,6,0,0]}>
            {data.map((d, i) => <Cell key={i} fill={colorFor(d[x])} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const isAmountCol = (col) => /amount|total|spend|sum|avg|max|min/i.test(col);

  return (
    <div className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour}`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour}`}>Data Analysis</div>
      </div>

      <div className="flex gap-2 mb-3">
        <input
          value={q}
          onChange={e=>setQ(e.target.value)}
          className={`flex-1 border rounded-lg px-3 py-2 ${currentStyles.interactions.focus.text_field}`}
          placeholder="e.g. Show spend by category"
        />
        <button onClick={() => runQuestion(q)} disabled={loading} className={`${currentStyles.background_colours.accent_colour} ${currentStyles.text.accented_component_text_colour} rounded-lg px-4`}>
          {loading ? 'Thinking…' : 'Analyze'}
        </button>
      </div>

      {error && <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">{error}</div>}

      {latestResult && (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Card>
            <div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour} mb-2`}>Table</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    {Object.keys(latestResult.table?.[0] || {}).map(k => (
                      <th key={k} className="text-left p-2 border-b">{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {latestResult.table.map((row, i) => (
                    <tr key={i} className="border-b last:border-0">
                      {Object.entries(row).map(([k, v], j) => (
                        <td key={j} className="p-2">
                          {typeof v === 'number' && isAmountCol(k) ? currencyFmt.format(v) : String(v ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card>
            <div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour} mb-2`}>Chart</div>
            <Chart />
          </Card>
        </div>
      )}
    </div>
  );
}
