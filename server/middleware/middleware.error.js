export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;
  if (process.env.NODE_ENV !== "production") {
    console.error("[ERROR]", err.message);
  }
  res.status(status).json({
    error: status === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message || "Something went wrong",
  });
}
