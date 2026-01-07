const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProctoringLog = sequelize.define('ProctoringLog', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    exam_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    event: { type: DataTypes.STRING, allowNull: false },
    confidence: { type: DataTypes.FLOAT, allowNull: true },
    payload: { type: DataTypes.JSON, allowNull: true },
    timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    tableName: 'proctoring_logs'
  });

  return ProctoringLog;
};
