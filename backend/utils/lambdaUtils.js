const jwt = require("jsonwebtoken");
const User = require("../models/User");

const getCorsHeaders = () => ({
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": process.env.CLIENT_URL || "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
});

exports.jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: getCorsHeaders(),
  body: JSON.stringify(body),
});

exports.parseBody = (event) => {
  if (!event || !event.body) return {};
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    const err = new Error("Invalid JSON request body");
    err.statusCode = 400;
    throw err;
  }
};

exports.authenticateEvent = async (event) => {
  const headers = event.headers || {};
  const authHeader = headers.authorization || headers.Authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) {
    const err = new Error("Not authorized, no token");
    err.statusCode = 401;
    throw err;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id, { excludePassword: true });
    if (!user) {
      const err = new Error("User not found");
      err.statusCode = 401;
      throw err;
    }
    return user;
  } catch (error) {
    if (error.statusCode === 401) throw error;
    const err = new Error("Not authorized, token failed");
    err.statusCode = 401;
    throw err;
  }
};

exports.getMethodAndPath = (event) => {
  const method =
    event.requestContext?.http?.method || event.httpMethod || "GET";
  const path = event.rawPath || event.path || "/";
  return { method: method.toUpperCase(), path };
};

/**
 * Wraps an async Lambda handler with CORS preflight handling and consistent JSON error responses.
 */
exports.withErrorHandling = (fn) => async (event) => {
  const { method } = exports.getMethodAndPath(event);
  if (method === "OPTIONS") {
    return { statusCode: 204, headers: getCorsHeaders(), body: "" };
  }

  try {
    const result = await fn(event);
    return exports.jsonResponse(result.statusCode || 200, result.data);
  } catch (error) {
    console.error("Lambda handler error:", error);
    const statusCode = error.statusCode || 500;
    return exports.jsonResponse(statusCode, {
      message: error.message || "Server error",
    });
  }
};
