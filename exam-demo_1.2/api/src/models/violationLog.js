const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ViolationLog = sequelize.define('ViolationLog', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    exam_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    severity: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 1 },
    details: { type: DataTypes.JSON, allowNull: true },
    warned: { type: DataTypes.BOOLEAN, defaultValue: false }
  }, {
    tableName: 'violation_logs'
  });

  return ViolationLog;
};
