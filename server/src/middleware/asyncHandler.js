// Express 4 does not automatically forward rejected promises from async
// route handlers to the error middleware. Wrap every controller with this
// so a thrown/rejected error becomes a proper 500 (or whatever the error
// handler decides) instead of an unhandled rejection.
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
