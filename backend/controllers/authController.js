const authService = require("../services/authService");

const sendServiceResponse = (res, result) =>
  res.status(result.statusCode).json(result.data);

exports.registerUser = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    return sendServiceResponse(res, result);
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(err.statusCode || 500).json({
      message: "Error registering user",
      error: err.message,
    });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    return sendServiceResponse(res, result);
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      message: "Error logging in user",
      error: err.message,
    });
  }
};

exports.getUserInfo = async (req, res) => {
  try {
    const result = await authService.getUserInfo(req.user.userId);
    return sendServiceResponse(res, result);
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      message: "Error fetching user info!",
      error: err.message,
    });
  }
};

exports.getUploadUrl = async (req, res) => {
  try {
    const result = await authService.getUploadUrl(req.body);
    return sendServiceResponse(res, result);
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      message: err.message || "Error creating upload URL",
    });
  }
};
