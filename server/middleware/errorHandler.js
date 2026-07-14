const logError = (err, req) => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    method: req?.method || 'N/A',
    path: req?.path || req?.originalUrl || 'N/A',
    status: err.status || err.statusCode || 500,
    message: err.message || 'Unknown error',
    code: err.code || null,
    stack: err.stack || null,
  };
  if (req?.body && Object.keys(req.body).length > 0) {
    const safeBody = { ...req.body };
    logData.body = safeBody;
  }
  console.error(`\x1b[31m[ERROR] ${timestamp}\x1b[0m`);
  console.error(`\x1b[31m  ${req?.method || '?'} ${req?.originalUrl || '?'} - ${err.status || 500}\x1b[0m`);
  console.error(`\x1b[31m  Message: ${err.message}\x1b[0m`);
  if (err.stack) {
    console.error(`\x1b[31m  Stack: ${err.stack.split('\n').slice(0, 4).join('\n')}\x1b[0m`);
  }
  return logData;
};

const errorHandler = (err, req, res, next) => {
  logError(err, req);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
    error: err.message || 'Internal server error',
    status,
  });
};

module.exports = errorHandler;
