const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Exam = sequelize.define('Exam', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    exam_name: { type: DataTypes.STRING, allowNull: false },
    duration: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    start_time: { type: DataTypes.DATE, allowNull: true },
    end_time: { type: DataTypes.DATE, allowNull: true },
    total_marks: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
    negative_marking: { type: DataTypes.FLOAT, defaultValue: 0 },
    instructions: { type: DataTypes.TEXT, allowNull: true },
    rules: { type: DataTypes.JSON, allowNull: true },
    status: { type: DataTypes.ENUM('draft','published','live','completed'), defaultValue: 'draft' }
  }, {
    tableName: 'exams'
  });

  return Exam;
};
