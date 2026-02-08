const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ExamAttempt = sequelize.define('ExamAttempt', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    exam_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    started_at: { type: DataTypes.DATE, allowNull: true },
    ended_at: { type: DataTypes.DATE, allowNull: true },
    status: { type: DataTypes.ENUM('in_progress', 'submitted', 'terminated', 'auto_submitted'), defaultValue: 'in_progress' },
    is_flagged: { type: DataTypes.BOOLEAN, defaultValue: false },
    meta: { type: DataTypes.JSON, allowNull: true }
  }, {
    tableName: 'exam_attempts'
  });

  return ExamAttempt;
};
