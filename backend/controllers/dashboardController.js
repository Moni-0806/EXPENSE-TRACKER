const dashboardService = require("../services/dashboardService");

exports.getDashboardData = async (req, res) => {
  try {
    const result = await dashboardService.getDashboardData(req.user.userId);
    return res.status(result.statusCode).json(result.data);
  } catch (error) {
    console.error("Dashboard Error:", error);
    return res
      .status(error.statusCode || 500)
      .json({ message: "Server Error", error: error.message });
  }
};
