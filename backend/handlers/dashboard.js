const dashboardService = require("../services/dashboardService");
const {
  authenticateEvent,
  getMethodAndPath,
  withErrorHandling,
} = require("../utils/lambdaUtils");

exports.handler = withErrorHandling(async (event) => {
  const { method } = getMethodAndPath(event);
  if (method !== "GET") {
    return { statusCode: 405, data: { message: "Method not allowed" } };
  }

  const user = await authenticateEvent(event);
  return dashboardService.getDashboardData(user.userId);
});
