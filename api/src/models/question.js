const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Question = sequelize.define('Question', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    exam_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    type: { type: DataTypes.ENUM('mcq','subjective','coding'), allowNull: false },
    statement: { type: DataTypes.TEXT, allowNull: false },
    choices: { type: DataTypes.JSON, allowNull: true },
    correct_answer: { type: DataTypes.JSON, allowNull: true },
    marks: { type: DataTypes.FLOAT, defaultValue: 0 },
    difficulty: { type: DataTypes.ENUM('easy','medium','hard'), defaultValue: 'medium' },
    tags: { type: DataTypes.JSON, allowNull: true }
  }, {
    tableName: 'questions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Question;
};
