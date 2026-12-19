const { incomeService } = require("../services/transactionService");
const {
  authenticateEvent,
  getMethodAndPath,
  parseBody,
  withErrorHandling,
} = require("../utils/lambdaUtils");

const createTransactionLambdaHandler = (service, basePrefix) =>
  withErrorHandling(async (event) => {
    const user = await authenticateEvent(event);
    const { method, path } = getMethodAndPath(event);

    if (method === "POST" && path.endsWith("/add")) {
      return service.add(user.userId, parseBody(event));
    }

    if (method === "GET" && path.endsWith("/get")) {
      return service.getAll(user.userId);
    }

    if (method === "GET" && path.endsWith("/downloadExcel")) {
      return service.downloadExcel(user.userId);
    }

    if (method === "DELETE") {
      const id =
        event.pathParameters?.id ||
        path.slice(path.lastIndexOf(basePrefix) + basePrefix.length);
      return service.remove(user.userId, id);
    }

    return { statusCode: 404, data: { message: "Route not found" } };
  });

exports.createTransactionLambdaHandler = createTransactionLambdaHandler;
exports.handler = createTransactionLambdaHandler(
  incomeService,
  "/api/v1/income/"
);
