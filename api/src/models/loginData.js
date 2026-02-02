const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const LoginData = sequelize.define('LoginData', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false },
    login_time: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    status: { type: DataTypes.STRING, defaultValue: 'success' },
    ip_address: { type: DataTypes.STRING, allowNull: true },
    user_agent: { type: DataTypes.STRING, allowNull: true }
  }, {
    tableName: 'login_data',
    timestamps: false
  });

  return LoginData;
};
