const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      role_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 3,
      },
      is_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
      blocked: { type: DataTypes.BOOLEAN, defaultValue: false },
      meta: { type: DataTypes.JSON, allowNull: true },
    },
    {
      tableName: "users",
    }
  );

  return User;
};
