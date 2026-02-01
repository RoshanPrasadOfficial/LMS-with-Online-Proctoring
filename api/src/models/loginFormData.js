const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const LoginFormData = sequelize.define('LoginFormData', {
        id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING, allowNull: true },
        email: { type: DataTypes.STRING, allowNull: false },
        password: { type: DataTypes.STRING, allowNull: false },
        role: { type: DataTypes.STRING, allowNull: true },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    }, {
        tableName: 'login_form_data',
        timestamps: false
    });

    return LoginFormData;
};
