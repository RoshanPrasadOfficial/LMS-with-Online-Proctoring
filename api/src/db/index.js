const { Sequelize } = require('sequelize');
const config = require('../config');
const logger = require('../utils/logger');

const sequelize = new Sequelize(
  config.db.database, config.db.username, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: (msg) => logger.debug(msg),
  define: {
    underscored: true,
    timestamps: true,
    paranoid: true
  }
});
console.log("GLOBAL SEQUELIZE OPTIONS:", sequelize.options);
console.log("GLOBAL DEFINE OPTIONS:", sequelize.options.define);


const initDb = async () => {
  // Import models
  const User = require('../models/user')(sequelize);
  const Role = require('../models/role')(sequelize);
  const Exam = require('../models/exam')(sequelize);
  const Question = require('../models/question')(sequelize);
  const ExamAttempt = require('../models/examAttempt')(sequelize);
  const Answer = require('../models/answer')(sequelize);
  const ProctoringLog = require('../models/proctoringLog')(sequelize);
  const ViolationLog = require('../models/violationLog')(sequelize);
  const Result = require('../models/result')(sequelize);
  const RefreshToken = require('../models/refreshToken')(sequelize);
  const LoginData = require('../models/loginData')(sequelize);
  const StudentLoginData = require('../models/studentLoginData')(sequelize);
  const AdminLoginData = require('../models/adminLoginData')(sequelize);

  // Associations
  const models = sequelize.models;

  models.Role.hasMany(models.User, { foreignKey: 'role_id' });
  models.User.belongsTo(models.Role, { foreignKey: 'role_id' });

  // This is the extra line we need to add to be safe:
  models.User.associate && models.User.associate(models);

  Exam.belongsToMany(User, { through: 'exam_candidates', as: 'candidates' });
  User.belongsToMany(Exam, { through: 'exam_candidates', as: 'exams' });

  Question.belongsTo(Exam, { foreignKey: 'exam_id' });
  Exam.hasMany(Question, { foreignKey: 'exam_id' });

  ExamAttempt.belongsTo(User, { foreignKey: 'user_id' });
  ExamAttempt.belongsTo(Exam, { foreignKey: 'exam_id' });
  Exam.hasMany(ExamAttempt, { foreignKey: 'exam_id' });

  Answer.belongsTo(ExamAttempt, { foreignKey: 'exam_attempt_id' });
  ExamAttempt.hasMany(Answer, { foreignKey: 'exam_attempt_id' });

  ProctoringLog.belongsTo(User, { foreignKey: 'user_id' });
  ProctoringLog.belongsTo(Exam, { foreignKey: 'exam_id' });

  ViolationLog.belongsTo(User, { foreignKey: 'user_id' });
  ViolationLog.belongsTo(Exam, { foreignKey: 'exam_id' });

  Result.belongsTo(User, { foreignKey: 'user_id' });
  Result.belongsTo(Exam, { foreignKey: 'exam_id' });

  RefreshToken.belongsTo(User, { foreignKey: 'user_id' });

  // Sync in dev only; in prod use migrations
  if (process.env.NODE_ENV !== 'production') {
    //await sequelize.sync({ alter: true });
    console.log("Skipping sync to prevent schema mismatch with centralized DB");
    logger.info('Database synced (alter)');
    // await sequelize.sync({ alter: true });
    // logger.info('Database synced (alter)');
  }

  return sequelize;
};

module.exports = { sequelize, initDb };
