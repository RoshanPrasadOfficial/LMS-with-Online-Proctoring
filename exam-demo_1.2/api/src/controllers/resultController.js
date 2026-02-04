const { sequelize } = require('../db');

// Evaluate an attempt: auto-evaluate MCQs, leave subjective for manual grading
const evaluateExamAttempt = async (attemptId) => {
  const Answer = require('../models/answer')(sequelize);
  const Question = require('../models/question')(sequelize);
  const Result = require('../models/result')(sequelize);
  const attemptAnswers = await Answer.findAll({ where: { exam_attempt_id: attemptId } });
  let total = 0;
  for (const a of attemptAnswers) {
    const q = await Question.findByPk(a.question_id);
    if (!q) continue;
    if (q.type === 'mcq') {
      const correct = JSON.stringify(q.correct_answer) === JSON.stringify(a.answer);
      a.marks_obtained = correct ? q.marks : (q.marks * -1 * (q.negative_marking || 0));
      await a.save();
      total += a.marks_obtained;
    }
  }
  // write result
  const examAttempt = await require('../models/examAttempt')(sequelize).findByPk(attemptId);
  const resRec = await Result.create({ exam_id: examAttempt.exam_id, user_id: examAttempt.user_id, total_marks: total, percentage: 0 });
  return resRec;
};

const evaluate = async (req, res, next) => {
  try {
    const { attempt_id } = req.body;
    const rec = await evaluateExamAttempt(attempt_id);
    res.json({ ok: true, result: rec });
  } catch (err) { next(err); }
};

const getExamResults = async (req, res, next) => {
  try {
    const Result = require('../models/result')(sequelize);
    const recs = await Result.findAll({ where: { exam_id: req.params.exam_id } });
    res.json(recs);
  } catch (err) { next(err); }
};

const getStudentResults = async (req, res, next) => {
  try {
    const Result = require('../models/result')(sequelize);
    const recs = await Result.findAll({ where: { user_id: req.params.student_id } });
    res.json(recs);
  } catch (err) { next(err); }
};

const getRank = async (req, res, next) => {
  try {
    const Result = require('../models/result')(sequelize);
    const recs = await Result.findAll({ where: { exam_id: req.params.exam_id }, order: [['total_marks','DESC']] });
    // compute ranks
    const ranks = recs.map((r,i) => ({ user_id: r.user_id, total_marks: r.total_marks, rank: i+1 }));
    res.json(ranks);
  } catch (err) { next(err); }
};

module.exports = { evaluate, evaluateExamAttempt, getExamResults, getStudentResults, getRank };
