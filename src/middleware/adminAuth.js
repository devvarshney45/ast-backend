/**
 * Admin Authentication Middleware.
 * Checks the `x-admin-key` header (or `Authorization: Bearer <key>`) against ADMIN_SECRET.
 */
function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_SECRET || 'astromadhu-admin-2026';
  const headerKey = req.headers['x-admin-key'];
  const authHeader = req.headers.authorization;
  const bearerKey =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (headerKey === expected || bearerKey === expected) {
    return next();
  }

  return res.status(401).json({
    success: false,
    message: 'Unauthorized: valid x-admin-key header is required.',
  });
}

module.exports = { requireAdmin };

