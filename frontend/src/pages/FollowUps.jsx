import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, Edit2, CheckCircle } from 'lucide-react';
import { outreachApi } from '../utils/api';
import { OUTCOME_CLASSES, followUpUrgency, fmtDate } from '../utils/constants';
import EntryModal from '../components/EntryModal';
import EntryDrawer from '../components/EntryDrawer';

export default function FollowUps() {
  const [entries, setEntries] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewId, setViewId]   = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function load() {
    const res = await outreachApi.followups();
    setEntries(res.data);
  }

  useEffect(() => { load(); }, []);

  async function markDone(e) {
    await outreachApi.update(e._id, { ...e, followUpDate: null, outcome: 'Follow-up needed' });
    toast.success('Follow-up cleared');
    load();
  }

  async function handleSave(form) {
    await outreachApi.update(editing._id, form);
    toast.success('Entry updated');
    load();
  }

  const overdue  = entries.filter(e => new Date(e.followUpDate) < new Date().setHours(0,0,0,0));
  const today    = entries.filter(e => {
    const d = new Date(e.followUpDate); const t = new Date();
    return d >= new Date(t.setHours(0,0,0,0)) && d <= new Date(t.setHours(23,59,59));
  });
  const upcoming = entries.filter(e => new Date(e.followUpDate) > new Date().setHours(23,59,59));

  function Section({ title, items, accent }) {
    if (items.length === 0) return null;
    return (
      <div className="mb-2">
        <div style={{ fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: accent, marginBottom: '.75rem' }}>{title} ({items.length})</div>
        <div className="card" style={{ padding: 0 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.85rem' }}>
            <thead>
              <tr>
                <th style={{ padding: '.625rem 1rem', textAlign: 'left', fontSize: '.7rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>HR name</th>
                <th style={{ padding: '.625rem 1rem', textAlign: 'left', fontSize: '.7rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>Company</th>
                <th style={{ padding: '.625rem 1rem', textAlign: 'left', fontSize: '.7rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>Last outcome</th>
                <th style={{ padding: '.625rem 1rem', textAlign: 'left', fontSize: '.7rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>Due</th>
                <th style={{ padding: '.625rem 1rem', textAlign: 'left', fontSize: '.7rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>Assigned</th>
                <th style={{ padding: '.625rem 1rem', borderBottom: '1px solid var(--border)' }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map(e => {
                const u = followUpUrgency(e.followUpDate);
                return (
                  <tr key={e._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '.75rem 1rem', fontWeight: 500 }}>
                      {e.hrName}
                      {e.notes && <div style={{ fontSize: '.72rem', color: 'var(--text-3)', marginTop: 2, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.notes}</div>}
                    </td>
                    <td style={{ padding: '.75rem 1rem', color: 'var(--text-2)' }}>{e.company}</td>
                    <td style={{ padding: '.75rem 1rem' }}><span className={`badge ${OUTCOME_CLASSES[e.outcome] || ''}`}>{e.outcome}</span></td>
                    <td style={{ padding: '.75rem 1rem' }}>{u && <span className={u.cls}>{u.label}</span>}</td>
                    <td style={{ padding: '.75rem 1rem', color: 'var(--text-3)', fontSize: '.8rem' }}>{e.assignedTo || '—'}</td>
                    <td style={{ padding: '.75rem 1rem' }}>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost" style={{ padding: '4px 8px' }} title="View details"
                          onClick={() => { setViewId(e._id); setDrawerOpen(true); }}>
                          <Eye size={14} />
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '4px 8px' }} title="Edit"
                          onClick={() => { setEditing(e); setModalOpen(true); }}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '4px 8px', color: 'var(--green)' }} title="Mark done"
                          onClick={() => markDone(e)}>
                          <CheckCircle size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Follow-ups</div>
        <div className="page-sub">{entries.length} pending follow-ups</div>
      </div>

      {entries.length === 0 && (
        <div className="empty-state mt-3">
          <CheckCircle size={36} style={{ margin: '0 auto 1rem', display: 'block', color: 'var(--green)', opacity: .6 }} />
          <p>All clear — no follow-ups pending.</p>
        </div>
      )}

      <Section title="Overdue"  items={overdue}  accent="var(--red)" />
      <Section title="Due today" items={today}   accent="var(--amber)" />
      <Section title="Upcoming" items={upcoming} accent="var(--text-3)" />

      <EntryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initial={editing}
      />

      <EntryDrawer
        id={viewId}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onEdit={(e) => { setEditing(e); setModalOpen(true); }}
        onDeleted={() => load()}
      />
    </div>
  );
}
