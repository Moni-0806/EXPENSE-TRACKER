const authService = require("../services/authService");
const {
  authenticateEvent,
  getMethodAndPath,
  parseBody,
  withErrorHandling,
} = require("../utils/lambdaUtils");

exports.handler = withErrorHandling(async (event) => {
  const { method, path } = getMethodAndPath(event);
  const body = method === "POST" ? parseBody(event) : {};

  if (method === "POST" && path.endsWith("/register")) {
    return authService.registerUser(body);
  }

  if (method === "POST" && path.endsWith("/login")) {
    return authService.loginUser(body);
  }

  if (method === "POST" && path.endsWith("/upload-image")) {
    return authService.getUploadUrl(body);
  }

  if (method === "GET" && path.endsWith("/getUser")) {
    const user = await authenticateEvent(event);
    return authService.getUserInfo(user.userId);
  }

  return { statusCode: 404, data: { message: "Route not found" } };
});
