const mongoose = require('mongoose');

const outreachSchema = new mongoose.Schema({
  hrName:       { type: String, required: true, trim: true },
  company:      { type: String, required: true, trim: true },
  designation:  { type: String, trim: true, default: '' },
  industry:     {
    type: String,
    enum: ['IT', 'BFSI', 'Manufacturing', 'Retail', 'Healthcare', 'Education', 'Other'],
    default: 'Other'
  },
  channel:      {
    type: String,
    required: true,
    enum: ['LinkedIn', 'Email', 'WhatsApp', 'Phone call', 'Referral']
  },
  outcome:      {
    type: String,
    required: true,
    enum: ['Interested', 'JD received', 'Not hiring now', 'No reply', 'Declined', 'Follow-up needed']
  },
  hrStatus:     {
    type: String,
    enum: ['Active', 'Warm', 'Cold', 'Blacklisted'],
    default: 'Warm'
  },
  contactEmail: { type: String, trim: true, default: '' },
  contactPhone: { type: String, trim: true, default: '' },
  notes:        { type: String, trim: true, default: '' },
  assignedTo:   { type: String, trim: true, default: '' },
  followUpDate: { type: Date, default: null },
  placements:   { type: Number, default: 0, min: 0 },
  outreachDate: { type: Date, default: Date.now },
  followUpNotes: [{
    text:      { type: String, required: true, trim: true },
    addedBy:   { type: String, trim: true, default: '' },
    createdAt: { type: Date, default: Date.now }
  }],
  activityLog: [{
    action:    { type: String, required: true },
    detail:    { type: String, trim: true, default: '' },
    by:        { type: String, trim: true, default: '' },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

outreachSchema.index({ outreachDate: -1 });
outreachSchema.index({ hrName: 'text', company: 'text', notes: 'text' });

module.exports = mongoose.model('Outreach', outreachSchema);
