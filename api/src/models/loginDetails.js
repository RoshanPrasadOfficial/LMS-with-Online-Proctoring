const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const LoginDetails = sequelize.define('LoginDetails', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    username: { type: DataTypes.STRING, allowNull: false }, // Matches DB structure
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: true },
    accessToken: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.ENUM('0', '1'), // Matches your 'enum' type in screenshot
      defaultValue: '1'
    },
    login_time: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'login_details',
    timestamps: true, // Set to true to use created_at/updated_at automatically
    underscored: false,
    createdAt: 'created_at', // Force Sequelize to use your specific column name
    updatedAt: 'modified_at'
  });

  return LoginDetails;
};