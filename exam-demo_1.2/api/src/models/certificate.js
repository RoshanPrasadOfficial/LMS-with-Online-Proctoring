const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Certificate = sequelize.define('Certificate', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    exam_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    path: { type: DataTypes.STRING, allowNull: false }
  }, {
    tableName: 'certificates'
  });

  return Certificate;
};
