module.exports = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!allowedRoles.length) return next();
    const userRole = req.user.role;
    if (allowedRoles.includes(userRole)) return next();
    return res.status(403).json({ error: 'Forbidden' });
  };
};
