const express = require('express');
const router = express.Router();
const { sequelize } = require('../db');
const examController = require('../controllers/examController');
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/', auth, roleGuard(['Admin', 'Examiner']), examController.createExam);
router.get('/', examController.listExams); // Removed auth for testing
router.get('/:id', examController.getExam); // Removed auth for testing
router.put('/:id', auth, roleGuard(['Admin', 'Examiner']), examController.updateExam);
router.delete('/:id', auth, roleGuard(['Admin']), examController.deleteExam);
router.post('/:id/publish', auth, roleGuard(['Admin', 'Examiner']), examController.publishExam);
router.post('/:id/assign-candidates', auth, roleGuard(['Admin', 'Examiner']), examController.assignCandidates);

router.post('/:id/questions', auth, roleGuard(['Admin', 'Examiner']), questionController.createQuestion);
// GET /api/exams/:id/questions
router.get('/:id/questions', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const Question = require('../models/question')(sequelize); // Ensure this path is correct

    const questions = await Question.findAll({
      where: { 
        exam_id: id,
        deleted_at: null 
      },
      order: [['created_at', 'ASC']]
    });

    res.json(questions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch questions for this exam" });
  }
});

module.exports = router;
