import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { statsApi, outreachApi } from '../utils/api';
import { OUTCOME_CLASSES, CHANNEL_CLASSES, fmtDate, followUpUrgency } from '../utils/constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

const OUTCOME_COLORS = {
  'Interested': '#12A97A', 'JD received': '#2B5BE8',
  'Not hiring now': '#C27C0E', 'No reply': '#8A90A8',
  'Declined': '#D03050', 'Follow-up needed': '#6B3FD8'
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [recent, setRecent] = useState([]);
  const [followups, setFollowups] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      statsApi.summary(),
      statsApi.trend(),
      outreachApi.getAll({ limit: 6, sort: '-outreachDate' }),
      outreachApi.followups(),
    ]).then(([s, t, r, f]) => {
      setStats(s.data);
      setTrend(t.data);
      setRecent(r.data.entries);
      setFollowups(f.data.slice(0, 5));
    });
  }, []);

  if (!stats) return <div className="text-muted mt-3">Loading dashboard…</div>;

  const interested  = stats.byOutcome.find(o => o._id === 'Interested')?.count || 0;
  const jdReceived  = stats.byOutcome.find(o => o._id === 'JD received')?.count || 0;
  const noReply     = stats.byOutcome.find(o => o._id === 'No reply')?.count || 0;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-sub">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Today's contacts</div>
          <div className="stat-value">{stats.todayCount}</div>
          <div className="stat-delta">logged today</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Interested</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{interested}</div>
          <div className="stat-delta">all time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">JDs received</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{jdReceived}</div>
          <div className="stat-delta">all time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Follow-ups due</div>
          <div className="stat-value" style={{ color: stats.followUpsDue > 0 ? 'var(--amber)' : 'var(--text-1)' }}>{stats.followUpsDue}</div>
          <div className="stat-delta">
            {stats.followUpsDue > 0
              ? <span style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => navigate('/followups')}>view all →</span>
              : 'none pending'}
          </div>
        </div>
      </div>

      <div className="chart-row">
        <div className="card">
          <div className="font-medium mb-2" style={{ fontSize: '.85rem' }}>Outreach last 7 days</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={trend} barSize={24}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-3)' }}
                tickFormatter={d => new Date(d).toLocaleDateString('en-IN', { weekday: 'short' })} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }}
                labelFormatter={d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              />
              <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="font-medium mb-2" style={{ fontSize: '.85rem' }}>Outcomes breakdown</div>
          {stats.byOutcome.length === 0
            ? <div className="empty-state" style={{ padding: '2rem' }}><p>No data yet</p></div>
            : <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={stats.byOutcome} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={70} paddingAngle={3}>
                    {stats.byOutcome.map((o, i) => (
                      <Cell key={i} fill={OUTCOME_COLORS[o._id] || '#8A90A8'} />
                    ))}
                  </Pie>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
          }
        </div>
      </div>

      <div className="chart-row">
        <div className="card">
          <div className="flex justify-between items-center mb-2">
            <div className="font-medium" style={{ fontSize: '.85rem' }}>Recent entries</div>
            <button className="btn btn-ghost" style={{ fontSize: '.75rem', padding: '3px 10px' }} onClick={() => navigate('/entries')}>View all</button>
          </div>
          {recent.length === 0
            ? <div className="empty-state" style={{ padding: '1.5rem' }}><p>No entries yet</p></div>
            : <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>HR name</th><th>Company</th><th>Channel</th><th>Outcome</th><th>Date</th>
                  </tr></thead>
                  <tbody>
                    {recent.map(e => (
                      <tr key={e._id}>
                        <td className="font-medium">{e.hrName}</td>
                        <td className="text-muted">{e.company}</td>
                        <td><span className={`channel-dot ${CHANNEL_CLASSES[e.channel] || ''}`}>{e.channel}</span></td>
                        <td><span className={`badge ${OUTCOME_CLASSES[e.outcome] || ''}`}>{e.outcome}</span></td>
                        <td className="text-muted">{fmtDate(e.outreachDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          }
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-2">
            <div className="font-medium" style={{ fontSize: '.85rem' }}>Follow-ups due</div>
            {followups.length > 0 && <button className="btn btn-ghost" style={{ fontSize: '.75rem', padding: '3px 10px' }} onClick={() => navigate('/followups')}>View all</button>}
          </div>
          {followups.length === 0
            ? <div className="empty-state" style={{ padding: '1.5rem' }}><p>No follow-ups pending</p></div>
            : followups.map(e => {
                const u = followUpUrgency(e.followUpDate);
                return (
                  <div key={e._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.625rem 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div className="font-medium text-sm">{e.hrName}</div>
                      <div className="text-muted">{e.company}</div>
                    </div>
                    {u && <span className={u.cls}>{u.label}</span>}
                  </div>
                );
              })
          }
        </div>
      </div>
    </div>
  );
}
