const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const examSubmissionController = require(
  "../controllers/examSubmission.controller"
);


// ================= SUMMARY =================
router.get("/summary", reportController.getSummary);
router.get("/overview", reportController.getOverview);

// ================= EXAMS =================
router.get("/exams", reportController.getExamReports);

router.get(
  "/exams/:examId/candidates",
  reportController.getExamCandidates
);

router.get(
  "/exams/:examId/insights",
  reportController.getExamInsights
);



// ================= EXAM SUBMISSION =================
router.post(
  "/exams/:examId/submit",
  examSubmissionController.submitExam
);


// ================= CANDIDATE ANSWERS (IMPORTANT) =================
router.get(
  "/exams/:examId/candidates/:userId/answers",
  reportController.getCandidateAnswers
);

// ================= CANDIDATES =================
router.get("/candidates", reportController.getCandidatesReport);

router.get(
  "/candidates/:candidateId/exams",
  reportController.getCandidateExams
);




// ================= VIOLATIONS =================
router.get("/violations/breakdown", reportController.getViolationBreakdown);

// ================= EXPORTS =================
router.get("/export", reportController.exportReport);
router.get("/export/exam/:id", reportController.exportExamReport);

// ================= TRENDS & HIGHLIGHTS =================
router.get("/trends", reportController.getPerformanceTrends);
router.get("/highlights", reportController.getHighlights);

module.exports = router;
