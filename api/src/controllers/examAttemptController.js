const { sequelize } = require('../db');
const { Op } = require('sequelize');

const startExam = async (req, res, next) => {
  try {
    const ExamAttempt = require('../models/examAttempt')(sequelize);
    const Exam = require('../models/exam')(sequelize);

    const { exam_id } = req.body;
    const userId = req.user.id;

    let attempt = await ExamAttempt.findOne({
      where: { exam_id, user_id: userId }
    });

    if (attempt) {
      return res.json({
        attempt_id: attempt.id,
        status: attempt.status
      });
    }

    const exam = await Exam.findByPk(exam_id);
    if (!exam) {
      return res.status(404).json({ error: "Exam not found" });
    }

    attempt = await ExamAttempt.create({
      exam_id,
      user_id: userId,
      started_at: new Date(),
      status: 'in_progress'
    });

    res.json({ attempt_id: attempt.id });
  } catch (err) {
    next(err);
  }
};


const saveAnswer = async (req, res, next) => {
  try {
    const { attempt_id, question_id, answer } = req.body;
    const Answer = require('../models/answer')(sequelize);
    const ExamAttempt = require('../models/examAttempt')(sequelize);

    const attempt = await ExamAttempt.findByPk(attempt_id);
    if (!attempt)
      return res.status(404).json({ error: 'Attempt not found' });

    let a = await Answer.findOne({
      where: { exam_attempt_id: attempt_id, question_id }
    });

    if (!a) {
      a = await Answer.create({
        exam_attempt_id: attempt_id,
        question_id,
        answer,
        encrypted: false
      });
    } else {
      a.answer = answer;
      await a.save();
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const submitExam = async (req, res, next) => {
  try {
    const ExamAttempt = require('../models/examAttempt')(sequelize);
    const { attempt_id } = req.body;

    const attempt = await ExamAttempt.findByPk(attempt_id);
    if (!attempt) {
      return res.status(404).json({ error: "Attempt not found" });
    }

    if (attempt.status === 'submitted') {
      return res.json({ ok: true });
    }

    attempt.status = 'submitted';
    attempt.ended_at = new Date();
    await attempt.save();

    const { evaluateExamAttempt } = require('./resultController');
    await evaluateExamAttempt(attempt.id);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

const status = async (req, res, next) => {
  try {
    const ExamAttempt = require('../models/examAttempt')(sequelize);
    const Answer = require('../models/answer')(sequelize);
    const { getAttemptState } =
      require('../services/attemptState.service');

    const attempt = await ExamAttempt.findOne({
      where: {
        exam_id: req.query.exam_id,
        user_id: req.user.id
      }
    });

    if (!attempt)
      return res.json({ status: 'not_started' });

    const answersCount = await Answer.count({
      where: { exam_attempt_id: attempt.id }
    });

    const attemptState = getAttemptState(attempt, answersCount);

    res.json({
      attempt_id: attempt.id,
      db_status: attempt.status,
      attempt_state: attemptState,
      started_at: attempt.started_at,
      ended_at: attempt.ended_at
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { startExam, saveAnswer, submitExam, status };
