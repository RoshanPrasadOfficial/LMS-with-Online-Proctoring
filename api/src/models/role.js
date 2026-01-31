const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Role = sequelize.define("Role", {
    name: DataTypes.STRING,
  }, {
    timestamps: false,
    paranoid: false,
    underscored: true
  });
  return Role;
};
