const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Result = sequelize.define('Result', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    exam_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    total_marks: { type: DataTypes.FLOAT, defaultValue: 0 },
    percentage: { type: DataTypes.FLOAT, defaultValue: 0 },
    grade: { type: DataTypes.STRING, allowNull: true },
    meta: { type: DataTypes.JSON, allowNull: true }
  }, {
    tableName: 'results'
  });

  return Result;
};
