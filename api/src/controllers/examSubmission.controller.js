const { sequelize } = require("../db");
const { QueryTypes } = require("sequelize");

exports.submitExam = async (req, res) => {
  const { examId } = req.params;
  const userId = req.user.id;

  try {
    const [attempt] = await sequelize.query(
      `
      SELECT id, status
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

    if (!attempt) {
      return res.status(404).json({
        message: "Exam attempt not found",
      });
    }

    if (attempt.status === "submitted") {
      return res.status(400).json({
        message: "Exam already submitted",
      });
    }

    await sequelize.query(
      `
      UPDATE exam_attempts
      SET status = 'submitted',
          ended_at = NOW()
      WHERE id = ?
      `,
      {
        replacements: [attempt.id],
        type: QueryTypes.UPDATE,
      }
    );

    res.json({
      success: true,
      message: "Exam submitted successfully",
    });

  } catch (err) {
    console.error("submitExam error:", err);
    res.status(500).json({
      message: "Failed to submit exam",
    });
  }
};
