const getAttemptState = (attempt, answersCount) => {
  if (!attempt) return 'NOT_STARTED';

  if (attempt.status === 'in_progress')
    return 'OPENED';

  if (attempt.status === 'submitted' && answersCount === 0)
    return 'SUBMITTED_NO_ANSWERS';

  if (['submitted', 'auto_submitted', 'terminated'].includes(attempt.status))
    return 'SUBMITTED';

  return 'UNKNOWN';
};

module.exports = { getAttemptState };
