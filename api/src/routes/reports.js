const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");

// Summary cards
router.get("/summary", reportController.getSummary);

// Exam table
router.get("/exams", reportController.getExamReports);

router.get(
  "/exams/:examId/candidates",
  (req, res, next) => {
    console.log("HIT candidates route", req.params.examId);
    next();
  },
  reportController.getExamCandidates
);

router.get(
  "/exams/:examId/candidates/:userId/answers",
  reportController.getCandidateAnswers
);

router.get("/candidates", reportController.getCandidatesReport);

router.get(
  "/candidates/:candidateId/exams",
  reportController.getCandidateExams
);

router.get(
  "/exams/:examId/candidates/:candidateId/answers",
  reportController.getCandidateAnswers
);
router.get(
  "/exams/:examId/insights",
  reportController.getExamInsights
);


// Violation breakdown
router.get("/violations/breakdown", reportController.getViolationBreakdown);

// Export all reports
router.get("/export", reportController.exportReport);

// Export single exam
router.get("/export/exam/:id", reportController.exportExamReport);

// Export Performance Trend
router.get("/trends", reportController.getPerformanceTrends);

router.get("/highlights", reportController.getHighlights)




module.exports = router;
