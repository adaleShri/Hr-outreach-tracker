const express = require('express');
const router = express.Router();
const Outreach = require('../models/Outreach');

// GET all with filters, search, pagination
router.get('/', async (req, res) => {
  try {
    const {
      search, outcome, channel, hrStatus, industry,
      assignedTo, dateFrom, dateTo,
      page = 1, limit = 20, sort = '-outreachDate'
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { hrName:  { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { notes:   { $regex: search, $options: 'i' } }
      ];
    }
    if (outcome)     query.outcome   = outcome;
    if (channel)     query.channel   = channel;
    if (hrStatus)    query.hrStatus  = hrStatus;
    if (industry)    query.industry  = industry;
    if (assignedTo)  query.assignedTo = assignedTo;
    if (dateFrom || dateTo) {
      query.outreachDate = {};
      if (dateFrom) query.outreachDate.$gte = new Date(dateFrom);
      if (dateTo)   query.outreachDate.$lte = new Date(new Date(dateTo).setHours(23,59,59));
    }

    const total = await Outreach.countDocuments(query);
    const entries = await Outreach.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ entries, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single
router.get('/:id', async (req, res) => {
  try {
    const entry = await Outreach.findById(req.params.id);
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create
router.post('/', async (req, res) => {
  try {
    const entry = new Outreach(req.body);
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update
router.put('/:id', async (req, res) => {
  try {
    const prev = await Outreach.findById(req.params.id);
    if (!prev) return res.status(404).json({ error: 'Entry not found' });

    const updates = { ...req.body };
    const logEntries = [];

    if (req.body.outcome && req.body.outcome !== prev.outcome)
      logEntries.push({ action: 'Outcome changed', detail: `${prev.outcome} → ${req.body.outcome}`, by: req.body._updatedBy || '', createdAt: new Date() });
    if (req.body.hrStatus && req.body.hrStatus !== prev.hrStatus)
      logEntries.push({ action: 'Status changed', detail: `${prev.hrStatus} → ${req.body.hrStatus}`, by: req.body._updatedBy || '', createdAt: new Date() });
    if (req.body.followUpDate && String(req.body.followUpDate) !== String(prev.followUpDate))
      logEntries.push({ action: 'Follow-up date set', detail: new Date(req.body.followUpDate).toDateString(), by: req.body._updatedBy || '', createdAt: new Date() });

    if (logEntries.length) {
      await Outreach.findByIdAndUpdate(req.params.id, { $push: { activityLog: { $each: logEntries } } });
    }

    delete updates._updatedBy;
    const entry = await Outreach.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json(entry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const entry = await Outreach.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET follow-ups due
router.get('/meta/followups', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const entries = await Outreach.find({
      followUpDate: { $lte: today },
      outcome: { $ne: 'Declined' }
    }).sort({ followUpDate: 1 }).limit(50);
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add follow-up note
router.post('/:id/notes', async (req, res) => {
  try {
    const { text, addedBy } = req.body;
    if (!text?.trim()) return res.status(400).json({ error: 'Note text is required' });
    const entry = await Outreach.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          followUpNotes: { text: text.trim(), addedBy: addedBy || '', createdAt: new Date() },
          activityLog:   { action: 'Note added', detail: text.trim().slice(0, 80), by: addedBy || '', createdAt: new Date() }
        }
      },
      { new: true }
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a follow-up note
router.delete('/:id/notes/:noteId', async (req, res) => {
  try {
    const entry = await Outreach.findByIdAndUpdate(
      req.params.id,
      { $pull: { followUpNotes: { _id: req.params.noteId } } },
      { new: true }
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST log a manual activity
router.post('/:id/activity', async (req, res) => {
  try {
    const { action, detail, by } = req.body;
    if (!action?.trim()) return res.status(400).json({ error: 'Action is required' });
    const entry = await Outreach.findByIdAndUpdate(
      req.params.id,
      { $push: { activityLog: { action, detail: detail || '', by: by || '', createdAt: new Date() } } },
      { new: true }
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
