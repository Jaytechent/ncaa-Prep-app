
const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getQuestionSummary,
  createQuestion,
  updateQuestion,
  deleteQuestion
} = require('../controllers/questionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/summary', getQuestionSummary);

router.route('/')
  .get(getQuestions)
  .post(protect, admin, createQuestion);

router.route('/:id')
  .put(protect, admin, updateQuestion)
  .delete(protect, admin, deleteQuestion);

module.exports = router;
