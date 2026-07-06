const express = require('express');
const router = express.Router();
const Outreach = require('../models/Outreach');

router.get('/summary', async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const range = {};
    if (dateFrom) range.$gte = new Date(dateFrom);
    if (dateTo)   range.$lte = new Date(new Date(dateTo).setHours(23,59,59));

    const dateFilter = Object.keys(range).length ? { outreachDate: range } : {};

    const [total, byOutcome, byChannel, byIndustry, followUpsDue, todayCount] = await Promise.all([
      Outreach.countDocuments(dateFilter),
      Outreach.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$outcome', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Outreach.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$channel', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Outreach.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$industry', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Outreach.countDocuments({
        followUpDate: { $lte: new Date(new Date().setHours(23,59,59,999)) }
      }),
      Outreach.countDocuments({
        outreachDate: {
          $gte: new Date(new Date().setHours(0,0,0,0)),
          $lte: new Date(new Date().setHours(23,59,59,999))
        }
      })
    ]);

    res.json({ total, byOutcome, byChannel, byIndustry, followUpsDue, todayCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Weekly trend - last 7 days
router.get('/trend', async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        date: d.toISOString().split('T')[0],
        from: new Date(d.setHours(0,0,0,0)),
        to:   new Date(d.setHours(23,59,59,999))
      });
    }
    const trend = await Promise.all(days.map(async (day) => {
      const count = await Outreach.countDocuments({ outreachDate: { $gte: day.from, $lte: day.to } });
      return { date: day.date, count };
    }));
    res.json(trend);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
