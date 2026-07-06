import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { OUTCOMES, CHANNELS, HR_STATUSES, INDUSTRIES } from '../utils/constants';

const EMPTY = {
  hrName: '', company: '', designation: '', industry: 'IT',
  channel: '', outcome: '', hrStatus: 'Warm',
  contactEmail: '', contactPhone: '',
  notes: '', assignedTo: '', followUpDate: '', placements: 0,
  outreachDate: new Date().toISOString().split('T')[0],
};

export default function EntryModal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        ...EMPTY, ...initial,
        outreachDate: initial.outreachDate ? initial.outreachDate.split('T')[0] : EMPTY.outreachDate,
        followUpDate: initial.followUpDate ? initial.followUpDate.split('T')[0] : '',
      });
    } else {
      setForm({ ...EMPTY, outreachDate: new Date().toISOString().split('T')[0] });
    }
    setErrors({});
  }, [initial, open]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function validate() {
    const e = {};
    if (!form.hrName.trim())   e.hrName = 'Required';
    if (!form.company.trim())  e.company = 'Required';
    if (!form.channel)         e.channel = 'Required';
    if (!form.outcome)         e.outcome = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{initial?._id ? 'Edit entry' : 'Log HR contact'}</h2>
          <button className="btn btn-ghost" style={{ padding: '4px 8px' }} onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field">
              <label>HR name *</label>
              <input value={form.hrName} onChange={e => set('hrName', e.target.value)} placeholder="e.g. Priya Sharma" />
              {errors.hrName && <span className="err">{errors.hrName}</span>}
            </div>
            <div className="field">
              <label>Company *</label>
              <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="e.g. TCS" />
              {errors.company && <span className="err">{errors.company}</span>}
            </div>
            <div className="field">
              <label>Designation</label>
              <input value={form.designation} onChange={e => set('designation', e.target.value)} placeholder="e.g. TA Manager" />
            </div>
            <div className="field">
              <label>Industry</label>
              <select value={form.industry} onChange={e => set('industry', e.target.value)}>
                {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Channel *</label>
              <select value={form.channel} onChange={e => set('channel', e.target.value)}>
                <option value="">Select channel</option>
                {CHANNELS.map(c => <option key={c}>{c}</option>)}
              </select>
              {errors.channel && <span className="err">{errors.channel}</span>}
            </div>
            <div className="field">
              <label>Outcome *</label>
              <select value={form.outcome} onChange={e => set('outcome', e.target.value)}>
                <option value="">Select outcome</option>
                {OUTCOMES.map(o => <option key={o}>{o}</option>)}
              </select>
              {errors.outcome && <span className="err">{errors.outcome}</span>}
            </div>
            <div className="field">
              <label>HR status</label>
              <select value={form.hrStatus} onChange={e => set('hrStatus', e.target.value)}>
                {HR_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Assigned to</label>
              <input value={form.assignedTo} onChange={e => set('assignedTo', e.target.value)} placeholder="Team member name" />
            </div>
            <div className="field">
              <label>Contact email</label>
              <input type="email" value={form.contactEmail} onChange={e => set('contactEmail', e.target.value)} placeholder="hr@company.com" />
            </div>
            <div className="field">
              <label>Contact phone</label>
              <input value={form.contactPhone} onChange={e => set('contactPhone', e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div className="field">
              <label>Outreach date</label>
              <input type="date" value={form.outreachDate} onChange={e => set('outreachDate', e.target.value)} />
            </div>
            <div className="field">
              <label>Follow-up date</label>
              <input type="date" value={form.followUpDate} onChange={e => set('followUpDate', e.target.value)} />
            </div>
            <div className="field">
              <label>Placements done</label>
              <input type="number" min="0" value={form.placements} onChange={e => set('placements', Number(e.target.value))} />
            </div>
            <div className="field full">
              <label>Notes</label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Requirements, preferences, next steps..." />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving…' : initial?._id ? 'Save changes' : 'Log contact'}
          </button>
        </div>
      </div>
    </div>
  );
}
