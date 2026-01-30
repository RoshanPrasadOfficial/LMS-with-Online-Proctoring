const { sequelize } = require('../db');
const QuestionModel = require('../models/question');
const getQuestionModel = () => QuestionModel(sequelize);
const getQuestionsByExam = async (req, res, next) => {
  try {
    const Question = require('../models/question')(sequelize);
    const { id } = req.params; 

    const questions = await Question.findAll({
      where: { 
        exam_id: id,
        deleted_at: null 
      },
      order: [['created_at', 'DESC']]
    });

    res.json(questions || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createQuestion = async (req, res, next) => {
  try {
        const Question = getQuestionModel();
        const { id: exam_id } = req.params; // Get exam_id from URL if called via /exams/:id/questions
        
        const questionData = {
            ...req.body,
            exam_id: exam_id || req.body.exam_id,
            // If choices is an array, Sequelize might need it as a string depending on your model
            choices: typeof req.body.choices === 'object' ? JSON.stringify(req.body.choices) : req.body.choices
        };

        const question = await Question.create(questionData);
        res.status(201).json(question);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create question" });
    }
};

const listQuestions = async (req, res, next) => {
  try {
    const Question = require('../models/question')(sequelize);
    const qs = await Question.findAll({
      where: { deleted_at: null },
      order: [['created_at', 'DESC']] 
    });
    res.json(qs);
  } catch (err) { next(err); }
};

const updateQuestion = async (req, res, next) => {
  const { id } = req.params;
    const { type, statement, marks, difficulty, choices, correct_answer } = req.body;

   try {
        const Question = getQuestionModel();
        const { id } = req.params;
        
        const updateData = {
            ...req.body,
            choices: typeof req.body.choices === 'object' ? JSON.stringify(req.body.choices) : req.body.choices
        };

        await Question.update(updateData, { where: { id } });
        const updated = await Question.findByPk(id);
        res.json(updated);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update question" });
    }
};
const deleteQuestion = async (req, res, next) => {
 const { id } = req.params;

    try {
    const { id } = req.params;
    const Question = getQuestionModel(); // Ensure this helper points to your Sequelize model

    const deletedCount = await Question.destroy({
      where: { id: id }
    });

    if (deletedCount === 0) {
      return res.status(404).json({ error: "Question not found" });
    }

    res.json({ message: "Question deleted successfully", id });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Failed to delete question" });
  }
};

const importQuestions = async (req, res, next) => {
  const { questions } = req.body; // Array of formatted question objects

    if (!Array.isArray(questions)) {
        return res.status(400).json({ error: "Invalid data format" });
    }

    try {
        const Question = getQuestionModel();
        
        // Use bulkCreate for efficiency
        const preparedData = questions.map(q => ({
            ...q,
            // Ensure choices are stored as JSON string if using MySQL
            choices: JSON.stringify(q.choices)
        }));

        await Question.bulkCreate(preparedData);

        res.status(201).json({ message: `${questions.length} questions imported successfully` });
    } catch (err) {
        console.error("Import Error:", err);
        res.status(500).json({ error: "Failed to import questions to database" });
    }
};

module.exports = {getQuestionsByExam, createQuestion, listQuestions, updateQuestion, deleteQuestion, importQuestions };