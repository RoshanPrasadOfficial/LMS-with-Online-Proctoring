module.exports = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!allowedRoles.length) return next();

    // Convert the user's role from the token to lowercase to be safe
    const userRole = req.user.role ? req.user.role.toLowerCase() : '';

    // Convert allowed roles list to lowercase for comparison
    const roles = allowedRoles.map(role => role.toLowerCase());

    if (!roles.includes(userRole)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
};
