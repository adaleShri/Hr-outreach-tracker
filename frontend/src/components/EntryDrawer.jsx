import { useState, useEffect, useRef } from 'react';
import { X, Edit2, Trash2, Plus, MessageSquare, Activity, Info, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { outreachApi } from '../utils/api';
import { OUTCOME_CLASSES, CHANNEL_CLASSES, fmtDate, followUpUrgency } from '../utils/constants';

const ACTIVITY_ICONS = {
  'Outcome changed':    '🔄',
  'Status changed':     '🏷️',
  'Follow-up date set': '📅',
  'Note added':         '📝',
  'Entry created':      '✨',
};

function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export default function EntryDrawer({ id, open, onClose, onEdit, onDeleted }) {
  const [entry, setEntry]   = useState(null);
  const [tab, setTab]       = useState('details');
  const [noteText, setNoteText] = useState('');
  const [addedBy, setAddedBy]  = useState('');
  const [saving, setSaving]    = useState(false);
  const noteRef = useRef(null);

  async function load() {
    if (!id) return;
    try {
      const res = await outreachApi.getOne(id);
      setEntry(res.data);
    } catch {
      toast.error('Could not load entry');
    }
  }

  useEffect(() => {
    if (open && id) { setTab('details'); setNoteText(''); load(); }
  }, [open, id]);

  async function submitNote() {
    if (!noteText.trim()) return;
    setSaving(true);
    try {
      const res = await outreachApi.addNote(id, { text: noteText.trim(), addedBy });
      setEntry(res.data);
      setNoteText('');
      toast.success('Note added');
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(noteId) {
    if (!confirm('Delete this note?')) return;
    const res = await outreachApi.deleteNote(id, noteId);
    setEntry(res.data);
    toast.success('Note deleted');
  }

  async function handleDelete() {
    if (!confirm(`Delete entry for ${entry.hrName}? This cannot be undone.`)) return;
    await outreachApi.delete(id);
    toast.success('Entry deleted');
    onClose();
    onDeleted?.();
  }

  if (!open) return null;

  const urgency = entry?.followUpDate ? followUpUrgency(entry.followUpDate) : null;

  const drawerStyle = {
    position: 'fixed', top: 0, right: 0, bottom: 0,
    width: 520, background: 'var(--surface)',
    borderLeft: '1px solid var(--border)',
    boxShadow: '-8px 0 40px rgba(0,0,0,.12)',
    display: 'flex', flexDirection: 'column',
    zIndex: 40, animation: 'slideIn .2s ease'
  };

  const overlayStyle = {
    position: 'fixed', inset: 0, background: 'rgba(15,17,23,.3)', zIndex: 39
  };

  const tabStyle = (t) => ({
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '.55rem 1rem', fontSize: '.82rem', fontWeight: 500,
    border: 'none', background: 'none', cursor: 'pointer',
    borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
    color: tab === t ? 'var(--accent)' : 'var(--text-3)',
    transition: 'color .15s',
  });

  const rowStyle = {
    display: 'grid', gridTemplateColumns: '120px 1fr',
    gap: '6px 12px', padding: '.5rem 0',
    borderBottom: '1px solid var(--border)',
    fontSize: '.85rem', alignItems: 'start'
  };

  return (
    <>
      <style>{`@keyframes slideIn{from{transform:translateX(40px);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
      <div style={overlayStyle} onClick={onClose} />
      <div style={drawerStyle}>

        {/* Header */}
        <div style={{ padding: '1.1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {entry ? (
              <>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 3 }}>{entry.hrName}</div>
                <div style={{ fontSize: '.82rem', color: 'var(--text-2)' }}>
                  {entry.designation ? `${entry.designation} · ` : ''}{entry.company}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  <span className={`badge ${OUTCOME_CLASSES[entry.outcome] || ''}`}>{entry.outcome}</span>
                  <span className={`hr-status hs-${entry.hrStatus}`}>{entry.hrStatus}</span>
                  {urgency && <span className={urgency.cls} style={{ fontSize: '.72rem' }}>↻ {urgency.label}</span>}
                </div>
              </>
            ) : <div style={{ color: 'var(--text-3)', fontSize: '.85rem' }}>Loading…</div>}
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {entry && <>
              <button className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: '.78rem' }}
                onClick={() => { onClose(); onEdit?.(entry); }}>
                <Edit2 size={13} /> Edit
              </button>
              <button className="btn btn-danger" style={{ padding: '5px 8px' }} onClick={handleDelete}>
                <Trash2 size={13} />
              </button>
            </>}
            <button className="btn btn-ghost" style={{ padding: '5px 8px' }} onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 1.5rem' }}>
          <button style={tabStyle('details')} onClick={() => setTab('details')}><Info size={14} />Details</button>
          <button style={tabStyle('notes')} onClick={() => setTab('notes')}>
            <MessageSquare size={14} />Follow-up notes
            {entry?.followUpNotes?.length > 0 && (
              <span style={{ background: 'var(--accent-bg)', color: 'var(--accent)', fontSize: '.68rem', fontWeight: 600, padding: '1px 6px', borderRadius: 10 }}>{entry.followUpNotes.length}</span>
            )}
          </button>
          <button style={tabStyle('activity')} onClick={() => setTab('activity')}>
            <Activity size={14} />Activity
            {entry?.activityLog?.length > 0 && (
              <span style={{ background: 'var(--gray-bg)', color: 'var(--text-2)', fontSize: '.68rem', fontWeight: 600, padding: '1px 6px', borderRadius: 10 }}>{entry.activityLog.length}</span>
            )}
          </button>
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem' }}>

          {/* DETAILS TAB */}
          {tab === 'details' && entry && (
            <div>
              <div style={{ fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--text-3)', marginBottom: '.75rem' }}>Contact info</div>

              {[
                ['Industry',    entry.industry || '—'],
                ['Channel',     <span className={`channel-dot ${CHANNEL_CLASSES[entry.channel] || ''}`}>{entry.channel}</span>],
                ['Email',       entry.contactEmail || '—'],
                ['Phone',       entry.contactPhone || '—'],
                ['Assigned to', entry.assignedTo || '—'],
                ['Placements',  entry.placements],
              ].map(([label, val]) => (
                <div key={label} style={rowStyle}>
                  <span style={{ color: 'var(--text-3)', fontSize: '.8rem' }}>{label}</span>
                  <span style={{ color: 'var(--text-1)' }}>{val}</span>
                </div>
              ))}

              <div style={{ fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--text-3)', margin: '1.25rem 0 .75rem' }}>Dates</div>

              {[
                ['Outreach date', fmtDate(entry.outreachDate)],
                ['Follow-up date', entry.followUpDate ? fmtDate(entry.followUpDate) : '—'],
                ['Added on', fmtDateTime(entry.createdAt)],
                ['Last updated', fmtDateTime(entry.updatedAt)],
              ].map(([label, val]) => (
                <div key={label} style={rowStyle}>
                  <span style={{ color: 'var(--text-3)', fontSize: '.8rem' }}>{label}</span>
                  <span style={{ color: 'var(--text-1)' }}>{val}</span>
                </div>
              ))}

              {entry.notes && (
                <>
                  <div style={{ fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--text-3)', margin: '1.25rem 0 .75rem' }}>Notes</div>
                  <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius)', padding: '.875rem 1rem', fontSize: '.85rem', color: 'var(--text-2)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                    {entry.notes}
                  </div>
                </>
              )}
            </div>
          )}

          {/* FOLLOW-UP NOTES TAB */}
          {tab === 'notes' && entry && (
            <div>
              {/* Add note form */}
              <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius-lg)', padding: '1rem', marginBottom: '1.25rem', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '.78rem', fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>Add follow-up note</div>
                <textarea
                  ref={noteRef}
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submitNote(); }}
                  placeholder="What happened on this follow-up? Any updates, requirements, or next steps…"
                  style={{ width: '100%', minHeight: 80, fontFamily: 'Inter, sans-serif', fontSize: '.85rem', padding: '.6rem .75rem', border: '1px solid var(--border-md)', borderRadius: 'var(--radius)', background: 'var(--surface)', color: 'var(--text-1)', resize: 'vertical', outline: 'none' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <input
                    value={addedBy}
                    onChange={e => setAddedBy(e.target.value)}
                    placeholder="Your name (optional)"
                    style={{ flex: 1, fontFamily: 'Inter, sans-serif', fontSize: '.8rem', padding: '.45rem .75rem', border: '1px solid var(--border-md)', borderRadius: 'var(--radius)', background: 'var(--surface)', color: 'var(--text-1)', outline: 'none' }}
                  />
                  <button className="btn btn-primary" style={{ padding: '.45rem .9rem', fontSize: '.82rem' }}
                    onClick={submitNote} disabled={saving || !noteText.trim()}>
                    <Send size={13} /> {saving ? 'Saving…' : 'Add note'}
                  </button>
                </div>
                <div style={{ fontSize: '.7rem', color: 'var(--text-3)', marginTop: 6 }}>Tip: Ctrl + Enter to save quickly</div>
              </div>

              {/* Notes list */}
              {entry.followUpNotes?.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-3)', fontSize: '.85rem' }}>
                  <MessageSquare size={28} style={{ margin: '0 auto 10px', display: 'block', opacity: .4 }} />
                  No follow-up notes yet. Add the first one above.
                </div>
              )}

              {[...(entry.followUpNotes || [])].reverse().map((note) => (
                <div key={note._id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem', marginBottom: 10, position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <span style={{ fontSize: '.78rem', fontWeight: 500, color: note.addedBy ? 'var(--accent)' : 'var(--text-3)' }}>
                        {note.addedBy || 'Team member'}
                      </span>
                      <span style={{ fontSize: '.72rem', color: 'var(--text-3)', marginLeft: 8 }}>{fmtDateTime(note.createdAt)}</span>
                    </div>
                    <button onClick={() => deleteNote(note._id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '2px 4px', borderRadius: 4 }}
                      title="Delete note">
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p style={{ fontSize: '.85rem', color: 'var(--text-1)', lineHeight: 1.65, whiteSpace: 'pre-wrap', margin: 0 }}>{note.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* ACTIVITY LOG TAB */}
          {tab === 'activity' && entry && (
            <div>
              {entry.activityLog?.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-3)', fontSize: '.85rem' }}>
                  <Activity size={28} style={{ margin: '0 auto 10px', display: 'block', opacity: .4 }} />
                  No activity logged yet.
                </div>
              )}

              <div style={{ position: 'relative' }}>
                {[...(entry.activityLog || [])].reverse().map((log, i, arr) => (
                  <div key={log._id || i} style={{ display: 'flex', gap: 12, marginBottom: i < arr.length - 1 ? 0 : 0 }}>
                    {/* Timeline line */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 32, flexShrink: 0 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.85rem', zIndex: 1 }}>
                        {ACTIVITY_ICONS[log.action] || '•'}
                      </div>
                      {i < arr.length - 1 && <div style={{ width: 1, flex: 1, background: 'var(--border)', minHeight: 20 }} />}
                    </div>

                    <div style={{ flex: 1, paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 4 }}>
                        <span style={{ fontSize: '.85rem', fontWeight: 500, color: 'var(--text-1)' }}>{log.action}</span>
                        <span style={{ fontSize: '.7rem', color: 'var(--text-3)' }}>{fmtDateTime(log.createdAt)}</span>
                      </div>
                      {log.detail && (
                        <div style={{ fontSize: '.8rem', color: 'var(--text-2)', marginTop: 3 }}>{log.detail}</div>
                      )}
                      {log.by && (
                        <div style={{ fontSize: '.72rem', color: 'var(--text-3)', marginTop: 2 }}>by {log.by}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
