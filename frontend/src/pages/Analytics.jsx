import { useEffect, useState } from 'react';
import { statsApi } from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

const COLORS = ['#2B5BE8','#12A97A','#C27C0E','#D03050','#6B3FD8','#8A90A8'];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo]   = useState('');

  useEffect(() => {
    statsApi.trend().then(r => setTrend(r.data));
  }, []);

  useEffect(() => {
    statsApi.summary({ dateFrom, dateTo }).then(r => setStats(r.data));
  }, [dateFrom, dateTo]);

  if (!stats) return <div className="text-muted mt-3">Loading analytics…</div>;

  const totalOutcome = stats.byOutcome.reduce((s, o) => s + o.count, 0);

  return (
    <div>
      <div className="page-header">
        <div className="header-row">
          <div>
            <div className="page-title">Analytics</div>
            <div className="page-sub">Outreach performance overview</div>
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-muted" style={{ fontSize: '.78rem' }}>Date range:</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ fontSize: '.8rem', padding: '.4rem .75rem', border: '1px solid var(--border-md)', borderRadius: 'var(--radius)', background: 'var(--surface)', color: 'var(--text-1)' }} />
            <span className="text-muted">–</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ fontSize: '.8rem', padding: '.4rem .75rem', border: '1px solid var(--border-md)', borderRadius: 'var(--radius)', background: 'var(--surface)', color: 'var(--text-1)' }} />
            {(dateFrom || dateTo) &&
              <button onClick={() => { setDateFrom(''); setDateTo(''); }}
                style={{ fontSize: '.75rem', padding: '.35rem .75rem', border: '1px solid var(--border-md)', borderRadius: 'var(--radius)', background: 'transparent', cursor: 'pointer', color: 'var(--text-2)' }}>
                Clear
              </button>}
          </div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-label">Total contacts</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Today</div>
          <div className="stat-value">{stats.todayCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Follow-ups pending</div>
          <div className="stat-value" style={{ color: 'var(--amber)' }}>{stats.followUpsDue}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Conversion (Interested)</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>
            {totalOutcome ? Math.round((stats.byOutcome.find(o => o._id === 'Interested')?.count || 0) / totalOutcome * 100) : 0}%
          </div>
        </div>
      </div>

      <div className="chart-row">
        <div className="card">
          <div className="font-medium mb-2" style={{ fontSize: '.85rem' }}>Outreach by channel</div>
          {stats.byChannel.length === 0
            ? <div className="text-muted" style={{ padding: '2rem', textAlign: 'center' }}>No data</div>
            : <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.byChannel} layout="vertical" barSize={18}>
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-3)' }} allowDecimals={false} />
                  <YAxis dataKey="_id" type="category" tick={{ fontSize: 12, fill: 'var(--text-2)' }} width={90} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
                  <Bar dataKey="count" radius={[0,4,4,0]}>
                    {stats.byChannel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          }
        </div>

        <div className="card">
          <div className="font-medium mb-2" style={{ fontSize: '.85rem' }}>Outcome distribution</div>
          {stats.byOutcome.length === 0
            ? <div className="text-muted" style={{ padding: '2rem', textAlign: 'center' }}>No data</div>
            : <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={stats.byOutcome} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                    {stats.byOutcome.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
          }
        </div>
      </div>

      <div className="card">
        <div className="font-medium mb-2" style={{ fontSize: '.85rem' }}>Daily trend — last 7 days</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={trend} barSize={32}>
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-3)' }}
              tickFormatter={d => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} allowDecimals={false} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }}
              labelFormatter={d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
            <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-row" style={{ marginTop: '1rem' }}>
        <div className="card">
          <div className="font-medium mb-2" style={{ fontSize: '.85rem' }}>By industry</div>
          {stats.byIndustry.length === 0
            ? <div className="text-muted" style={{ padding: '2rem', textAlign: 'center' }}>No data</div>
            : stats.byIndustry.map((row, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '.4rem 0', borderBottom: i < stats.byIndustry.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ width: 80, fontSize: '.8rem', color: 'var(--text-2)' }}>{row._id}</div>
                  <div style={{ flex: 1, height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round(row.count / stats.total * 100)}%`, background: COLORS[i % COLORS.length], borderRadius: 4 }} />
                  </div>
                  <div style={{ fontSize: '.8rem', fontWeight: 500, color: 'var(--text-1)', minWidth: 28, textAlign: 'right' }}>{row.count}</div>
                </div>
              ))
          }
        </div>
      </div>
    </div>
  );
}
