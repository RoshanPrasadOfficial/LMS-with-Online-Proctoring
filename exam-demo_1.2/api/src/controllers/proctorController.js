const { sequelize } = require('../db');

const faceTrack = async (req, res, next) => {
  try {
    // Persist a proctoring log
    const ProctoringLog = require('../models/proctoringLog')(sequelize);
    const { exam_id, user_id, confidence, payload } = req.body;
    const rec = await ProctoringLog.create({ exam_id, user_id, event: 'face_track', confidence, payload });
    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

const multiFace = async (req, res, next) => {
  try {
    const ProctoringLog = require('../models/proctoringLog')(sequelize);
    const { exam_id, user_id, faces_detected } = req.body;
    const rec = await ProctoringLog.create({ exam_id, user_id, event: 'multi_face', confidence: faces_detected, payload: req.body });
    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

const voiceDetect = async (req, res, next) => {
  try {
    const ProctoringLog = require('../models/proctoringLog')(sequelize);
    const { exam_id, user_id, confidence } = req.body;
    const rec = await ProctoringLog.create({ exam_id, user_id, event: 'voice_detect', confidence, payload: req.body });
    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

const eyeMovement = async (req, res, next) => {
  try {
    const ProctoringLog = require('../models/proctoringLog')(sequelize);
    const { exam_id, user_id, payload } = req.body;
    const rec = await ProctoringLog.create({ exam_id, user_id, event: 'eye_movement', payload });
    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

const tabSwitch = async (req, res, next) => {
  try {
    const ProctoringLog = require('../models/proctoringLog')(sequelize);
    const { exam_id, user_id, payload } = req.body;
    const rec = await ProctoringLog.create({ exam_id, user_id, event: 'tab_switch', payload });
    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

const screenExit = async (req, res, next) => {
  try {
    const ProctoringLog = require('../models/proctoringLog')(sequelize);
    const { exam_id, user_id, payload } = req.body;
    const rec = await ProctoringLog.create({ exam_id, user_id, event: 'screen_exit', payload });
    res.json({ ok: true, id: rec.id });
  } catch (err) { next(err); }
};

module.exports = { faceTrack, multiFace, voiceDetect, eyeMovement, tabSwitch, screenExit };
