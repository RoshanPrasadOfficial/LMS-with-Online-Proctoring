const { getAttemptState } = require('../services/attemptState.service');

const { sequelize } = require("../db");
const { QueryTypes } = require("sequelize");

// Helper
function getRange(req) {
  let { start, end } = req.query;

  // ✅ Default dates if missing
  if (!start) start = "2000-01-01";
  if (!end) end = "2100-12-31";

  const from = new Date(start);
  const to = new Date(end);

  // Normalize time
  from.setHours(0, 0, 0, 0);
  to.setHours(23, 59, 59, 999);

  // ✅ Final validation
  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    throw new Error("Invalid date range");
  }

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

    const [exams] = await sequelize.query(
      `SELECT COUNT(*) AS totalExams
       FROM exams
       WHERE start_time BETWEEN ? AND ?`,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    const [candidates] = await sequelize.query(
      `
      SELECT COUNT(DISTINCT ea.user_id) AS totalCandidates
      FROM exam_attempts ea
      JOIN exams e ON e.id = ea.exam_id
       WHERE ea.status = 'submitted'

AND e.start_time BETWEEN ? AND ?

      `,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    const [passRate] = await sequelize.query(
  `
  SELECT ROUND(
  COUNT(DISTINCT CASE WHEN r.percentage >= 40 THEN ea.user_id END)
  / COUNT(DISTINCT ea.user_id) * 100,
  1
) AS avgPassRate
FROM exam_attempts ea
JOIN exams e ON e.id = ea.exam_id
LEFT JOIN results r
  ON r.exam_id = ea.exam_id
 AND r.user_id = ea.user_id
WHERE ea.status = 'submitted'
AND e.start_time BETWEEN ? AND ?



  `,
  { replacements: [from, to], type: QueryTypes.SELECT }
);


    const [violations] = await sequelize.query(
      `
      SELECT COUNT(*) AS violations
      FROM violation_logs v
      JOIN exams e ON e.id = v.exam_id
      WHERE e.start_time BETWEEN ? AND ?
      `,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    res.json({
      totalExams: exams.totalExams || 0,
      totalCandidates: candidates.totalCandidates || 0,
      avgPassRate: passRate.avgPassRate || 0,
      violations: violations.violations || 0,
      examsChange: "0%",
      candidatesChange: "0%",
      passRateChange: "0%",
      violationsChange: "0%"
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

        COUNT(DISTINCT ea.user_id) AS candidates,

        ROUND(
          AVG(r.percentage),
          1
        ) AS avgScore,

        ROUND(
          COUNT(DISTINCT CASE WHEN r.percentage >= 40 THEN ea.user_id END)
          / NULLIF(COUNT(DISTINCT ea.user_id), 0) * 100,
          1
        ) AS passRate,

        COUNT(DISTINCT v.id) AS violations

      FROM exams e
LEFT JOIN exam_attempts ea
  ON ea.exam_id = e.id
 AND ea.status = 'submitted'


      LEFT JOIN results r
        ON r.exam_id = ea.exam_id
       AND r.user_id = ea.user_id

      LEFT JOIN violation_logs v
        ON v.exam_id = e.id
       AND v.user_id = ea.user_id

      WHERE e.start_time BETWEEN ? AND ?

      GROUP BY e.id, e.exam_name, e.start_time
      ORDER BY e.start_time DESC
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
        DATE(e.start_time) AS date,
        ROUND(AVG(r.percentage), 1) AS avgScore
      FROM exams e
      JOIN exam_attempts ea
  ON ea.exam_id = e.id
 AND ea.status = 'submitted'

      LEFT JOIN results r
        ON r.exam_id = ea.exam_id
       AND r.user_id = ea.user_id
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

        ea.status AS attemptState,

        tq.totalQuestions,
        COALESCE(aq.attempted, 0) AS attempted,
        (tq.totalQuestions - COALESCE(aq.attempted, 0)) AS skipped,

        -- Correct score (skipped counted as 0)
        ROUND(
          COALESCE(aq.totalMarksObtained, 0)
          / NULLIF(tq.totalMarks, 0) * 100,
          1
        ) AS score,

        -- RESULT LOGIC (PASS / PARTIAL_PASS / FAIL)
        CASE
          WHEN ea.status <> 'submitted' THEN 'PENDING'
          WHEN
            ROUND(
              COALESCE(aq.totalMarksObtained, 0)
              / NULLIF(tq.totalMarks, 0) * 100,
              1
            ) < 40
          THEN 'FAIL'
          WHEN
            (tq.totalQuestions - COALESCE(aq.attempted, 0))
            > (tq.totalQuestions * 0.5)
          THEN 'PARTIAL_PASS'
          ELSE 'PASS'
        END AS result,

        COALESCE(v.violationCount, 0) AS violations,

        -- Risk logic
        CASE
          WHEN COALESCE(v.violationCount, 0) >= 5 THEN 'HIGH'
          WHEN COALESCE(v.violationCount, 0) >= 2 THEN 'MEDIUM'
          ELSE 'LOW'
        END AS riskLevel

      FROM exam_attempts ea
      JOIN users u ON u.id = ea.user_id

      -- total questions & marks
      JOIN (
        SELECT
          exam_id,
          COUNT(*) AS totalQuestions,
          SUM(marks) AS totalMarks
        FROM questions
        WHERE exam_id = ?
        GROUP BY exam_id
      ) tq ON tq.exam_id = ea.exam_id

      -- attempted & marks
      LEFT JOIN (
        SELECT
          ea.exam_id,
          ea.user_id,
          COUNT(DISTINCT a.question_id) AS attempted,
          SUM(a.marks_obtained) AS totalMarksObtained
        FROM answers a
        JOIN exam_attempts ea ON ea.id = a.exam_attempt_id
        WHERE ea.exam_id = ?
        GROUP BY ea.exam_id, ea.user_id
      ) aq
        ON aq.exam_id = ea.exam_id
       AND aq.user_id = ea.user_id

      -- violations
      LEFT JOIN (
        SELECT exam_id, user_id, COUNT(*) AS violationCount
        FROM violation_logs
        WHERE exam_id = ?
        GROUP BY exam_id, user_id
      ) v
        ON v.exam_id = ea.exam_id
       AND v.user_id = ea.user_id

      WHERE ea.exam_id = ?
        AND u.role_id = 3

      ORDER BY
        FIELD(ea.status, 'submitted', 'in_progress', 'opened'),
        score DESC
      `,
      {
        replacements: [examId, examId, examId, examId],
        type: QueryTypes.SELECT
      }
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};



// ---------------- EXAM → CANDIDATE → ANSWERS ----------------


exports.getCandidateAnswers = async (req, res) => {
  try {
    const { examId, userId } = req.params;
    console.log("getCandidateAnswers HIT", examId, userId);
    // =========================
    // 1️⃣ Get all questions of exam
    // =========================
    const questions = await sequelize.query(
      `
      SELECT
        q.id,
        q.statement AS question,
        q.type,
        q.difficulty
      FROM questions q
      WHERE q.exam_id = ?
      ORDER BY q.id
      `,
      {
        replacements: [examId],
        type: QueryTypes.SELECT,
      }
    );

    // =========================
    // 2️⃣ Get exam attempt (any status)
    // =========================
    const [attempt] = await sequelize.query(
      `
      SELECT id, status, started_at, ended_at
      FROM exam_attempts
      WHERE exam_id = ?
        AND user_id = ?
      LIMIT 1
      `,
      {
        replacements: [examId, userId],
        type: QueryTypes.SELECT,
      }
    );

    // =========================
    // 3️⃣ Get answers from question_attempts
    // =========================
    const answers = attempt
      ? await sequelize.query(
          `
          
          SELECT
  a.question_id,
  JSON_UNQUOTE(JSON_EXTRACT(a.answer, '$.selected')) AS selected_answer,
  (a.marks_obtained > 0) AS is_correct,
  a.marks_obtained
FROM answers a
JOIN exam_attempts ea ON ea.id = a.exam_attempt_id
WHERE ea.exam_id = ?
  AND ea.user_id = ?


          `,
          {
            replacements: [examId, userId],
            type: QueryTypes.SELECT,
          }
        )
      : [];

    // Map answers by question_id for fast lookup
    const answersMap = new Map(
      answers.map(a => [a.question_id, a])
    );

    // =========================
    // 4️⃣ Determine attempt state
    // =========================
    const attemptState = getAttemptState(
      attempt,
      answers.length
    );

    // =========================
    // 5️⃣ Build response per question
    // =========================
    const response = questions.map(q => {
      const ans = answersMap.get(q.id);

      return {
        questionId: q.id,
        question: q.question,
        type: q.type,
        difficulty: q.difficulty,

        attempted: Boolean(ans),

        selectedAnswer: ans ? ans.selected_answer : null,

        marksObtained: ans ? ans.marks_obtained : 0,

        result: ans
          ? ans.is_correct
            ? "CORRECT"
            : "WRONG"
          : "SKIPPED",
      };
    });

    // =========================
    // 6️⃣ Final API response
    // =========================
    res.json({
      attempt_state: attemptState,

      summary: {
        totalQuestions: questions.length,
        attempted: answers.length,
        skipped:
          attemptState === "OPENED"
            ? questions.length
            : questions.length - answers.length,
      },

      message:
        attemptState === "OPENED"
          ? "Candidate opened the exam but did not attempt any question"
          : null,

      questions: response,
    });

  } catch (err) {
    console.error("getCandidateAnswers error:", err);
    res.status(500).json({
      error: "Failed to load candidate answers",
    });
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
          WHEN COUNT(qa.id) > 0 AND AVG(r.percentage) >= 40 THEN 'PASS'
          ELSE 'FAIL'
        END AS result,

        COUNT(DISTINCT v.id) AS violations

      FROM exam_attempts ea
      JOIN exams e ON e.id = ea.exam_id

      LEFT JOIN results r
        ON r.exam_id = e.id
       AND r.user_id = ea.user_id

      LEFT JOIN question_attempts qa
        ON qa.exam_id = e.id
       AND qa.user_id = ea.user_id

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


exports.getHighlights = async (req, res, next) => {
  try {
    const { from, to } = getRange(req);

    // Highest pass-rate exam
    const exams = await sequelize.query(
      `
      SELECT
        e.exam_name AS name,
        ROUND(
          COUNT(DISTINCT CASE WHEN r.percentage >= 40 THEN ea.user_id END)
          / COUNT(DISTINCT ea.user_id) * 100,
          1
        ) AS passRate
      FROM exams e
      JOIN exam_attempts ea
  ON ea.exam_id = e.id
 AND ea.status = 'submitted'

      LEFT JOIN results r
        ON r.exam_id = ea.exam_id
       AND r.user_id = ea.user_id
      WHERE e.start_time BETWEEN ? AND ?
      GROUP BY e.id
      ORDER BY passRate DESC
      LIMIT 1
      `,
      { replacements: [from, to], type: QueryTypes.SELECT }
    );

    res.json({
      highestPassRateExam: exams.length
        ? { name: exams[0].name, passRate: exams[0].passRate }
        : null
    });

  } catch (err) {
    next(err);
  }
};


exports.getOverview = async (req, res, next) => {
  try {
    const summary = await new Promise((resolve, reject) =>
      exports.getSummary(req, { json: resolve }, reject)
    );

    const violations = await new Promise((resolve, reject) =>
      exports.getViolationBreakdown(req, { json: resolve }, reject)
    );

    const trends = await new Promise((resolve, reject) =>
      exports.getPerformanceTrends(req, { json: resolve }, reject)
    );

    const highlights = await new Promise((resolve, reject) =>
      exports.getHighlights(req, { json: resolve }, reject)
    );

    res.json({
      cards: {
        totalExams: summary.totalExams,
        totalCandidates: summary.totalCandidates,
        avgPassRate: summary.avgPassRate,
        violations: summary.violations,
        changes: {
          exams: summary.examsChange,
          candidates: summary.candidatesChange
        }
      },
      charts: {
        performanceTrend: trends,
        violationBreakdown: violations
      },
      highlights
    });

  } catch (err) {
    next(err);
  }
};


// console.log("EXPORT EXAM REPORT EXISTS:", typeof exports.exportExamReport);

