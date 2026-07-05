/**
 * authorizeRoles: restricts a route to specific roles, e.g. authorizeRoles('admin').
 * Must be used after `protect` so req.user is already populated.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(new Error(`Access denied: requires role(s) ${allowedRoles.join(', ')}`));
    }
    next();
  };
};

module.exports = { authorizeRoles };
