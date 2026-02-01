const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const StudentLoginData = sequelize.define('StudentLoginData', {
        id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING, allowNull: true },
        email: { type: DataTypes.STRING, allowNull: false },
        password: { type: DataTypes.STRING, allowNull: false },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    }, {
        tableName: 'student_login_data',
        timestamps: false
    });

    return StudentLoginData;
};
