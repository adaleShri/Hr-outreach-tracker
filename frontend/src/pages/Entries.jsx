import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Eye, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { outreachApi } from '../utils/api';
import { OUTCOMES, CHANNELS, HR_STATUSES, OUTCOME_CLASSES, CHANNEL_CLASSES, fmtDate } from '../utils/constants';
import EntryModal from '../components/EntryModal';
import EntryDrawer from '../components/EntryDrawer';

export default function Entries() {
  const [data, setData]       = useState({ entries: [], total: 0, pages: 1 });
  const [page, setPage]       = useState(1);
  const [filters, setFilters] = useState({ search: '', outcome: '', channel: '', hrStatus: '' });
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewId, setViewId]   = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await outreachApi.getAll({ ...filters, page, limit: 15 });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  function setFilter(k, v) {
    setFilters(f => ({ ...f, [k]: v }));
    setPage(1);
  }

  function openDrawer(id) { setViewId(id); setDrawerOpen(true); }

  async function handleSave(form) {
    if (editing?._id) {
      await outreachApi.update(editing._id, form);
      toast.success('Entry updated');
    } else {
      await outreachApi.create(form);
      toast.success('Contact logged');
    }
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this entry?')) return;
    await outreachApi.delete(id);
    toast.success('Entry deleted');
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div className="header-row">
          <div>
            <div className="page-title">All entries</div>
            <div className="page-sub">{data.total} total contacts</div>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
            + Log contact
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search name, company, notes…"
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
        />
        <select value={filters.outcome} onChange={e => setFilter('outcome', e.target.value)}>
          <option value="">All outcomes</option>
          {OUTCOMES.map(o => <option key={o}>{o}</option>)}
        </select>
        <select value={filters.channel} onChange={e => setFilter('channel', e.target.value)}>
          <option value="">All channels</option>
          {CHANNELS.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={filters.hrStatus} onChange={e => setFilter('hrStatus', e.target.value)}>
          <option value="">All statuses</option>
          {HR_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        {(filters.search || filters.outcome || filters.channel || filters.hrStatus) &&
          <button className="btn btn-ghost" style={{ fontSize: '.78rem', padding: '.35rem .75rem' }}
            onClick={() => { setFilters({ search:'', outcome:'', channel:'', hrStatus:'' }); setPage(1); }}>
            Clear filters
          </button>
        }
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>HR name</th>
                <th>Company</th>
                <th>Designation</th>
                <th>Channel</th>
                <th>Outcome</th>
                <th>Status</th>
                <th>Assigned to</th>
                <th>Follow-up</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-3)' }}>Loading…</td></tr>
              )}
              {!loading && data.entries.length === 0 && (
                <tr>
                  <td colSpan={10}>
                    <div className="empty-state">
                      <p>No entries found. Try adjusting your filters or log a new contact.</p>
                    </div>
                  </td>
                </tr>
              )}
              {!loading && data.entries.map(e => (
                <tr key={e._id} style={{ cursor: 'pointer' }} onClick={() => openDrawer(e._id)}>
                  <td>
                    <div className="font-medium">{e.hrName}</div>
                    {e.contactEmail && <div className="text-muted" style={{ fontSize: '.72rem' }}>{e.contactEmail}</div>}
                  </td>
                  <td>{e.company}</td>
                  <td className="text-muted">{e.designation || '—'}</td>
                  <td><span className={`channel-dot ${CHANNEL_CLASSES[e.channel] || ''}`}>{e.channel}</span></td>
                  <td><span className={`badge ${OUTCOME_CLASSES[e.outcome] || ''}`}>{e.outcome}</span></td>
                  <td><span className={`hr-status hs-${e.hrStatus}`}>{e.hrStatus}</span></td>
                  <td className="text-muted">{e.assignedTo || '—'}</td>
                  <td className="text-muted">{e.followUpDate ? fmtDate(e.followUpDate) : '—'}</td>
                  <td className="text-muted">{fmtDate(e.outreachDate)}</td>
                  <td onClick={ev => ev.stopPropagation()}>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost" style={{ padding: '4px 8px' }} title="View details"
                        onClick={() => openDrawer(e._id)}>
                        <Eye size={14} />
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '4px 8px' }} title="Edit"
                        onClick={() => { setEditing(e); setModalOpen(true); }}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-danger" style={{ padding: '4px 8px' }} title="Delete"
                        onClick={() => handleDelete(e._id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {data.pages > 1 && (
        <div className="pagination">
          <span className="text-muted">Page {page} of {data.pages}</span>
          <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: Math.min(data.pages, 7) }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={page === data.pages} onClick={() => setPage(p => p + 1)}>
            <ChevronRight size={14} />
          </button>
        </div>
      )}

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
