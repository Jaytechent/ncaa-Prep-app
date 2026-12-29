const User = require('../models/User');
const Question = require('../models/Question');

// Aggregate-only public figures for the marketing landing page.
const getPublicStats = async (req, res, next) => {
  try {
    const [students, questions] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      Question.countDocuments()
    ]);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ students, questions });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPublicStats };
