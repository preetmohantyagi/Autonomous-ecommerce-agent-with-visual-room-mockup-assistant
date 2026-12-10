const csrfMiddleware = (req, res, next) => {
  const allowedOrigin = process.env.CLIENT_URL;
  const isNativeClient = req.get("X-Client-Type") === "mobile";
  const usesBearerToken = (req.get("Authorization") || "").startsWith("Bearer ");

  // Native apps do not send browser Origin/cookie credentials. Authenticated
  // native requests use a bearer token; login/register identify as mobile.
  if (isNativeClient && (usesBearerToken || ["/api/auth/login", "/api/auth/register"].includes(req.originalUrl.split("?")[0]))) {
    return next();
  }

  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");
  const csrfHeader = req.get("X-CSRF-Protection");

  if (origin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      code: "INVALID_ORIGIN",
      message: "Request origin not allowed",
    });
  }

  if (!csrfHeader) {
    return res.status(403).json({
      success: false,
      code: "CSRF_TOKEN_MISSING",
      message: "CSRF protection header missing",
    });
  }

  next();
};

module.exports = csrfMiddleware;