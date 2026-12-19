const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { createAvatarUploadUrl, resolveImageUrl } = require("./s3Service");

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "24h" });
};

const buildUserPayload = async (user) => ({
  _id: user.userId,
  fullName: user.fullName,
  email: user.email,
  profileImageUrl: await resolveImageUrl(user.profileImageUrl),
});

exports.registerUser = async (body = {}) => {
  const { fullName, email, password, profileImageUrl } = body;

  if (!fullName || !email || !password) {
    return { statusCode: 400, data: { message: "All fields are required!" } };
  }

  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    return { statusCode: 400, data: { message: "Email already in use!" } };
  }

  const user = await User.create({
    fullName,
    email,
    password,
    profileImageUrl: profileImageUrl || "",
  });

  const userPayload = await buildUserPayload(user);

  return {
    statusCode: 201,
    data: {
      id: user.userId,
      user: userPayload,
      token: generateToken(user.userId),
    },
  };
};

exports.loginUser = async (body = {}) => {
  const { email, password } = body;

  if (!email || !password) {
    return { statusCode: 400, data: { message: "All fields are required!" } };
  }

  const user = await User.findByEmail(email);
  if (!user || !(await User.matchPassword(password, user.password))) {
    return { statusCode: 400, data: { message: "Invalid Credentials!" } };
  }

  const userPayload = await buildUserPayload(user);

  return {
    statusCode: 200,
    data: {
      id: user.userId,
      user: userPayload,
      token: generateToken(user.userId),
    },
  };
};

exports.getUserInfo = async (userId) => {
  const user = await User.findById(userId, { excludePassword: true });
  if (!user) {
    return { statusCode: 404, data: { message: "User not found!" } };
  }

  return {
    statusCode: 200,
    data: await buildUserPayload(user),
  };
};

exports.getUploadUrl = async (body = {}) => {
  const { fileName, contentType } = body;
  if (!fileName || !contentType) {
    return {
      statusCode: 400,
      data: { message: "fileName and contentType are required!" },
    };
  }

  const result = await createAvatarUploadUrl({ fileName, contentType });
  return { statusCode: 200, data: result };
};
