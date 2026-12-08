// Global error handler. Every error ends up here.
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;

  // bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  // do not show internal errors to the user
  if (status === 500) {
    console.error(err);
    message = 'Internal server error';
  }

  res.status(status).json({ error: { message, details: err.details } });
};

module.exports = errorHandler;
