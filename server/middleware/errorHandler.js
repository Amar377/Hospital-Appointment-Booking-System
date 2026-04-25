/** Express 404 and error-handling middleware. */

export function notFound(req, res) {
  return res.status(404).json({ message: `Not found: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Server error';
  return res.status(status).json({ message });
}
