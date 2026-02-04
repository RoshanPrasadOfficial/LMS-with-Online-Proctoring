const { sequelize } = require('../db');

const createQuestion = async (req, res, next) => {
  try {
    const Question = require('../models/question')(sequelize);
    const q = await Question.create(req.body);
    res.status(201).json(q);
  } catch (err) { next(err); }
};

const listQuestions = async (req, res, next) => {
  try {
    const Question = require('../models/question')(sequelize);
    const qs = await Question.findAll();
    res.json(qs);
  } catch (err) { next(err); }
};

const updateQuestion = async (req, res, next) => {
  try {
    const Question = require('../models/question')(sequelize);
    const q = await Question.findByPk(req.params.id);
    if (!q) return res.status(404).json({ error: 'Question not found' });
    Object.assign(q, req.body);
    await q.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const Question = require('../models/question')(sequelize);
    const q = await Question.findByPk(req.params.id);
    if (!q) return res.status(404).json({ error: 'Question not found' });
    await q.destroy();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const importQuestions = async (req, res, next) => {
  try {
    // Placeholder for CSV/Excel parsing & batch create
    res.json({ ok: true, message: 'Import endpoint - implement file parsing' });
  } catch (err) { next(err); }
};

module.exports = { createQuestion, listQuestions, updateQuestion, deleteQuestion, importQuestions };
