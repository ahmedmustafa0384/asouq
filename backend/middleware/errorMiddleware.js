const isDev = process.env.NODE_ENV === "development";

const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID format";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = err.message;
  } else if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  } else if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired";
  }

  const response = { message };
  if (isDev) {
    response.stack = err.stack;
  }

  res.status(status).json(response);
};

module.exports = errorHandler;
