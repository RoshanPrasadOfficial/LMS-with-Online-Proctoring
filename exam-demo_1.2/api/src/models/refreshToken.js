const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const RefreshToken = sequelize.define(
    'RefreshToken',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      token: {
        type: DataTypes.STRING(512),
        allowNull: false,
      },
      user_id: {
        type: DataTypes.BIGINT.UNSIGNED, // 🔥 MUST MATCH users.id
        allowNull: true,                 // REQUIRED for SET NULL
      },
      revoked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      ip_address: {
        type: DataTypes.STRING,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      tableName: 'refresh_tokens',
      timestamps: true,
      underscored: true,
      engine: 'InnoDB',
    }
  );

  RefreshToken.associate = (models) => {
    RefreshToken.belongsTo(models.User, {
      foreignKey: 'user_id',
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
  };

  return RefreshToken;
};
