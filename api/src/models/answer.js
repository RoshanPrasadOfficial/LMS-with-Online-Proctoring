const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Answer = sequelize.define('Answer', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    exam_attempt_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    question_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    answer: { type: DataTypes.JSON, allowNull: true },
    encrypted: { type: DataTypes.BOOLEAN, defaultValue: false },
    marks_obtained: { type: DataTypes.FLOAT, defaultValue: 0 }
  }, {
    tableName: 'answers'
  });

  return Answer;
};
