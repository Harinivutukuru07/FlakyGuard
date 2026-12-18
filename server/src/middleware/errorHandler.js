export function notFound(req, res) {
  res.status(404).json({ error: { code: 404, message: 'Route not found' } });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = 500;
  let message = 'Internal server error';

  if (error.name === 'CastError') {
    status = 400;
    message = 'Invalid test id';
  } else if (error.status === 404) {
    status = 404;
    message = error.message || 'Test not found';
  }

  if (status === 500) console.error(error);
  res.status(status).json({ error: { code: status, message } });
}
