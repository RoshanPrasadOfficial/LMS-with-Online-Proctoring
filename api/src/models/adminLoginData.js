const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const AdminLoginData = sequelize.define('AdminLoginData', {
        id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING, allowNull: true },
        email: { type: DataTypes.STRING, allowNull: false },
        password: { type: DataTypes.STRING, allowNull: false },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    }, {
        tableName: 'admin_login_data',
        timestamps: false
    });

    return AdminLoginData;
};
