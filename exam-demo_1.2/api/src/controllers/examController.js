const { sequelize } = require('../db');

const createExam = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const payload = req.body;
    const exam = await Exam.create(payload);
    res.status(201).json(exam);
  } catch (err) {
    next(err);
  }
};

const listExams = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const exams = await Exam.findAll();
    res.json(exams);
  } catch (err) { next(err); }
};

const getExam = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    res.json(exam);
  } catch (err) { next(err); }
};

const updateExam = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    Object.assign(exam, req.body);
    await exam.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const deleteExam = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    await exam.destroy();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const publishExam = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    exam.status = 'published';
    await exam.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const assignCandidates = async (req, res, next) => {
  try {
    const Exam = require('../models/exam')(sequelize);
    const User = require('../models/user')(sequelize);
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    const { candidateIds } = req.body; // array
    const users = await User.findAll({ where: { id: candidateIds } });
    await exam.addCandidates(users);
    res.json({ ok: true });
  } catch (err) { next(err); }
};

module.exports = { createExam, listExams, getExam, updateExam, deleteExam, publishExam, assignCandidates };
