export const OUTCOMES = ['Interested', 'JD received', 'Not hiring now', 'No reply', 'Declined', 'Follow-up needed'];
export const CHANNELS = ['LinkedIn', 'Email', 'WhatsApp', 'Phone call', 'Referral'];
export const HR_STATUSES = ['Active', 'Warm', 'Cold', 'Blacklisted'];
export const INDUSTRIES = ['IT', 'BFSI', 'Manufacturing', 'Retail', 'Healthcare', 'Education', 'Other'];

export const OUTCOME_CLASSES = {
  'Interested':       'badge-interested',
  'JD received':      'badge-jd',
  'Not hiring now':   'badge-not-now',
  'No reply':         'badge-no-reply',
  'Declined':         'badge-declined',
  'Follow-up needed': 'badge-followup',
};

export const CHANNEL_CLASSES = {
  'LinkedIn':   'ch-LinkedIn',
  'Email':      'ch-Email',
  'WhatsApp':   'ch-WhatsApp',
  'Phone call': 'ch-Phone',
  'Referral':   'ch-Referral',
};

export function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function followUpUrgency(d) {
  if (!d) return null;
  const diff = Math.floor((new Date(d) - new Date().setHours(0,0,0,0)) / 86400000);
  if (diff < 0)  return { label: `${Math.abs(diff)}d overdue`, cls: 'urgency-overdue' };
  if (diff === 0) return { label: 'Today', cls: 'urgency-today' };
  if (diff <= 3)  return { label: `In ${diff}d`, cls: 'urgency-soon' };
  return { label: fmtDate(d), cls: 'urgency-soon' };
}
