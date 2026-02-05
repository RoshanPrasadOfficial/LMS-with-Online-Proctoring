
const { sequelize } = require("../db");
const { QueryTypes } = require("sequelize");

// Helper
function getRange(req) {
  const { start, end } = req.query;

  const from = new Date(start);
  from.setHours(0, 0, 0, 0);

  const to = new Date(end);
  to.setHours(23, 59, 59, 999);

  return { from, to };
}



// % change helper
function calcChange(current, previous) {
  if (!previous || previous === 0) return "0%";
  const change = ((current - previous) / previous) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
}

// ---------------- SUMMARY ----------------
exports.getSummary = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);
    console.log("RANGE DEBUG");
console.log("FROM:", from);
console.log("TO:", to);

    // ---------- CURRENT PERIOD ----------
    const [exams] = await sequelize.query(
      `SELECT COUNT(*) as totalExams 
       FROM exams 
       WHERE start_time BETWEEN ? AND ?`,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    const [candidates] = await sequelize.query(
  `SELECT COUNT(DISTINCT a.user_id) as totalCandidates
   FROM exam_attempts a
   JOIN users u ON u.id = a.user_id
   JOIN exams e ON e.id = a.exam_id
   WHERE u.role_id = 3
     AND e.start_time BETWEEN ? AND ?`,

      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    const [passRate] = await sequelize.query(
      `SELECT 
  ROUND(
    (SUM(r.percentage >= 40) / COUNT(*)) * 100,
    1
  ) AS avgPassRate
FROM results r
JOIN exams e ON e.id = r.exam_id
WHERE e.start_time BETWEEN ? AND ?`,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    const [violations] = await sequelize.query(
      `SELECT COUNT(*) as violations
       FROM violation_logs v
       JOIN exams e ON e.id = v.exam_id
       WHERE e.start_time BETWEEN ? AND ?`,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    // ---------- PREVIOUS PERIOD ----------
    const diff = to.getTime() - from.getTime();
    const prevFrom = new Date(from.getTime() - diff);
    const prevTo = new Date(from.getTime() - 1);

    const [prevExams] = await sequelize.query(
      `SELECT COUNT(*) as totalExams 
       FROM exams 
       WHERE start_time BETWEEN ? AND ?`,
      { replacements: [prevFrom, prevTo], type: QueryTypes.SELECT }
    );
const [prevCandidates] = await sequelize.query(
  `SELECT COUNT(DISTINCT a.user_id) as totalCandidates
   FROM exam_attempts a
   JOIN users u ON u.id = a.user_id
   JOIN exams e ON e.id = a.exam_id
   WHERE u.role_id = 3
     AND e.start_time BETWEEN ? AND ?`,

  { replacements: [prevFrom, prevTo], type: QueryTypes.SELECT }
);

    // ---------- % CHANGE CALCULATION ----------
    let examsChange = "0%";

    if (prevExams.totalExams > 0) {
      const change =
        ((exams.totalExams - prevExams.totalExams) /
          prevExams.totalExams) *
        100;

      examsChange = `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
    }

    // ---------- RESPONSE ----------
    res.json({
  totalExams: exams.totalExams || 0,
  totalCandidates: candidates.totalCandidates || 0,
  avgPassRate: Number(passRate.avgPassRate || 0).toFixed(1),
  violations: violations.violations || 0,

  examsChange: calcChange(
    exams.totalExams,
    prevExams.totalExams
  ),

  candidatesChange: calcChange(
    candidates.totalCandidates,
    prevCandidates.totalCandidates
  ),

  passRateChange: "0%",       // can enhance later
  violationsChange: "0%",     // can enhance later
});

  } catch (err) {
    next(err);
  }
};

// ---------------- EXAM REPORTS ----------------
exports.getExamReports = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);

    const rows = await sequelize.query(
      `
      SELECT 
        e.id,
        e.exam_name AS name,
        e.start_time AS date,

      (SELECT COUNT(DISTINCT a.user_id)
 FROM exam_attempts a
 JOIN users u ON u.id = a.user_id
 JOIN exams ex ON ex.id = a.exam_id
 WHERE a.exam_id = e.id
   AND u.role_id = 3
   AND ex.start_time BETWEEN ? AND ?) AS candidates,


        (SELECT ROUND(AVG(r.percentage), 1)
 FROM results r
 JOIN exams ex ON ex.id = r.exam_id
 WHERE r.exam_id = e.id
   AND ex.start_time BETWEEN ? AND ?) AS avgScore,

(SELECT ROUND(AVG(r.percentage >= 40) * 100, 1)
 FROM results r
 JOIN exams ex ON ex.id = r.exam_id
 WHERE r.exam_id = e.id
   AND ex.start_time BETWEEN ? AND ?) AS passRate,

        (SELECT COUNT(*)
         FROM violation_logs v
         JOIN exams ex ON ex.id = v.exam_id
         WHERE v.exam_id = e.id
           AND ex.start_time BETWEEN ? AND ?) AS violations

      FROM exams e
      WHERE e.start_time BETWEEN ? AND ?
      ORDER BY e.start_time DESC
      `,
      {
        replacements: [from, to, from, to, from, to, from, to, from, to],
        type: QueryTypes.SELECT,
      }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// ---------------- VIOLATION BREAKDOWN ----------------
exports.getViolationBreakdown = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);

    const rows = await sequelize.query(
      `
      SELECT v.type, COUNT(*) as count
      FROM violation_logs v
      JOIN exams e ON e.id = v.exam_id
      WHERE e.start_time BETWEEN ? AND ?
      GROUP BY v.type
      `,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    const total = rows.reduce((s, r) => s + r.count, 0);

    const formatted = rows.map(r => ({
      type: r.type,
      count: r.count,
      percentage: total ? Math.round((r.count / total) * 100) : 0,
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
};

// ---------------- EXPORT ALL ----------------
exports.exportReport = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);

    const rows = await sequelize.query(
      `SELECT id, exam_name, start_time 
       FROM exams 
       WHERE start_time BETWEEN ? AND ?`,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    let csv = "id,exam_name,start_time\n";
    rows.forEach(r => {
      csv += `${r.id},${r.exam_name},${r.start_time}\n`;
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=reports.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

// ---------------- EXPORT SINGLE ----------------
exports.exportExamReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    const rows = await sequelize.query(
      `SELECT id, exam_name, start_time 
       FROM exams WHERE id = ?`,
      { replacements: [id], type: QueryTypes.SELECT }
    );

    const exam = rows[0];
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    let csv = "id,exam_name,start_time\n";
    csv += `${exam.id},${exam.exam_name},${exam.start_time}\n`;

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=exam.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
};
exports.getPerformanceTrends = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);

    const rows = await sequelize.query(
      `
      SELECT 
        DATE(e.start_time) as date,
        AVG(r.percentage) as avgScore
      FROM results r
      JOIN exams e ON e.id = r.exam_id
      WHERE e.start_time BETWEEN ? AND ?
      GROUP BY DATE(e.start_time)
      ORDER BY DATE(e.start_time)
      `,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};


exports.getHighlights = async (req, res) => {
  try {
    const { from, to } = getRange(req);

    // 1) Most common violation
    const violations = await sequelize.query(`
      SELECT v.type, COUNT(*) as count
      FROM violation_logs v
      JOIN exams e ON e.id = v.exam_id
      WHERE e.start_time BETWEEN ? AND ?
      GROUP BY v.type
      ORDER BY count DESC
      LIMIT 1
    `, {
      replacements: [from, to],
      type: QueryTypes.SELECT
    });

    // 2) Highest pass rate exam
    const exams = await sequelize.query(`
      SELECT e.exam_name as name,
      ROUND(AVG(r.percentage >= 40) * 100, 1) as passRate
      FROM results r
      JOIN exams e ON e.id = r.exam_id
      WHERE e.start_time BETWEEN ? AND ?
      GROUP BY e.id
      ORDER BY passRate DESC
      LIMIT 1
    `, {
      replacements: [from, to],
      type: QueryTypes.SELECT
    });

    // 3) Peak exam time
    const times = await sequelize.query(`
      SELECT HOUR(e.start_time) as hour, COUNT(*) as total
      FROM exams e
      WHERE e.start_time BETWEEN ? AND ?
      GROUP BY hour
      ORDER BY total DESC
      LIMIT 1
    `, {
      replacements: [from, to],
      type: QueryTypes.SELECT
    });

    res.json({
      mostCommonViolation: violations.length
        ? { type: violations[0].type, percentage: 100 }
        : null,

      highestPassRateExam: exams.length
        ? { name: exams[0].name, passRate: exams[0].passRate }
        : null,

      peakExamTime: times.length
        ? { time: `${times[0].hour}:00`, label: "Most scheduled exams" }
        : null,
    });

  } catch (err) {
    console.error("Highlights error:", err);
    res.status(500).json({ error: "highlights failed" });
  }
};
// ---------------- EXAM → CANDIDATES ----------------
exports.getExamCandidates = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const rows = await sequelize.query(
      `
      SELECT 
        u.id AS userId,
        u.name,
        u.email,

        ROUND(MAX(r.percentage), 1) AS score,

        CASE 
          WHEN MAX(r.percentage) >= 40 THEN 'PASS'
          ELSE 'FAIL'
        END AS result,

        COUNT(DISTINCT v.id) AS violations,

        ROUND(AVG(
          TIMESTAMPDIFF(
            MINUTE,
            ea.started_at,
            ea.ended_at
          )
        ), 1) AS avgTimeMinutes,

        CASE
          WHEN COUNT(DISTINCT v.id) >= 3 THEN 'HIGH'
          WHEN COUNT(DISTINCT v.id) = 2 THEN 'MEDIUM'
          ELSE 'LOW'
        END AS riskLevel

      FROM exam_attempts ea
      JOIN users u 
        ON u.id = ea.user_id
       AND u.role_id = 3   -- ONLY STUDENTS

      LEFT JOIN results r 
        ON r.exam_id = ea.exam_id
       AND r.user_id = u.id

      LEFT JOIN violation_logs v 
        ON v.exam_id = ea.exam_id
       AND v.user_id = u.id

      WHERE ea.exam_id = ?
        AND ea.status = 'submitted'

      GROUP BY u.id, u.name, u.email
      ORDER BY score DESC
      `,
      {
        replacements: [examId],
        type: QueryTypes.SELECT,
      }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};


// ---------------- EXAM → CANDIDATE → ANSWERS ----------------

exports.getCandidateAnswers = async (req, res, next) => {
  try {
    const { examId, userId } = req.params;

    const rows = await sequelize.query(
      `
      SELECT
        q.id AS questionId,
        q.statement AS question,
        q.type,
        q.choices,
        q.correct_answer AS correctAnswer,

        a.answer AS selectedAnswer,
        a.marks_obtained AS marksObtained,

        CASE
          WHEN a.marks_obtained > 0 THEN 'CORRECT'
          WHEN a.marks_obtained = 0 THEN 'WRONG'
          ELSE 'NOT ATTEMPTED'
        END AS result

      FROM questions q
      LEFT JOIN answers a
        ON a.question_id = q.id
       AND a.exam_attempt_id = (
         SELECT ea.id
         FROM exam_attempts ea
         WHERE ea.exam_id = ?
           AND ea.user_id = ?
           AND ea.status = 'submitted'
         ORDER BY ea.created_at DESC
         LIMIT 1
       )

      WHERE q.exam_id = ?
      ORDER BY q.id
      `,
      {
        replacements: [examId, userId, examId],
        type: QueryTypes.SELECT,
      }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};
// ---------------- TOTAL CANDIDATES ----------------
exports.getCandidatesReport = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);

    const rows = await sequelize.query(
      `
      SELECT
  u.id,
  u.name,
  u.email,
  COUNT(DISTINCT ea.exam_id) AS examsAttempted

FROM exam_attempts ea
JOIN users u 
  ON u.id = ea.user_id
 AND u.role_id = 3   -- 🔥 ONLY STUDENTS

JOIN exams e 
  ON e.id = ea.exam_id

WHERE e.start_time BETWEEN ? AND ?

GROUP BY u.id, u.name, u.email
ORDER BY examsAttempted DESC

      `,
      {
        replacements: [from, to],
        type: QueryTypes.SELECT,
      }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};
// -------- Candidate → Exams --------
exports.getCandidateExams = async (req, res, next) => {
  try {
    const { candidateId } = req.params;

    const rows = await sequelize.query(
      `
      SELECT
        e.id AS examId,
        e.exam_name AS examName,
        e.start_time AS date,

        ROUND(AVG(r.percentage), 1) AS score,

        CASE
          WHEN AVG(r.percentage) >= 40 THEN 'PASS'
          ELSE 'FAIL'
        END AS result,

        COUNT(v.id) AS violations

      FROM exam_attempts ea
      JOIN exams e ON e.id = ea.exam_id

      LEFT JOIN results r
        ON r.exam_id = e.id
       AND r.user_id = ea.user_id

      LEFT JOIN violation_logs v
        ON v.exam_id = e.id
       AND v.user_id = ea.user_id

      WHERE ea.user_id = ?

      GROUP BY e.id, e.exam_name, e.start_time
      ORDER BY e.start_time DESC
      `,
      {
        replacements: [candidateId],
        type: QueryTypes.SELECT,
      }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.getExamInsights = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const rows = await sequelize.query(
      `
      SELECT 
        COUNT(*) as totalQuestions,
        SUM(type = 'mcq') as mcq,
        SUM(type = 'subjective') as subjective,
        SUM(type = 'coding') as coding,
        SUM(difficulty = 'easy') as easy,
        SUM(difficulty = 'medium') as medium,
        SUM(difficulty = 'hard') as hard
      FROM questions
      WHERE exam_id = ?
      `,
      {
        replacements: [examId],
        type: QueryTypes.SELECT,
      }
    );

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};



console.log("EXPORT EXAM REPORT EXISTS:", typeof exports.exportExamReport);

