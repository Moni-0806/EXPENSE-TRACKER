const crypto = require("crypto");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Client, S3_BUCKET_NAME } = require("../config/aws");

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png"]);
const UPLOAD_URL_TTL_SECONDS = 300;
const DOWNLOAD_URL_TTL_SECONDS = 300;
const AVATAR_READ_TTL_SECONDS = 86400; // Matches 24h JWT session

const ensureBucketConfigured = () => {
  if (!S3_BUCKET_NAME) {
    throw new Error("S3_BUCKET_NAME environment variable is not configured.");
  }
};

const sanitizeFileName = (fileName = "avatar.png") => {
  return String(fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
};

/**
 * Creates a short-lived pre-signed PUT URL so the browser can upload
 * a profile avatar directly to the private S3 bucket.
 */
exports.createAvatarUploadUrl = async ({ fileName, contentType }) => {
  ensureBucketConfigured();

  if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
    const err = new Error("Only .jpeg, .jpg, and .png formats are allowed.");
    err.statusCode = 400;
    throw err;
  }

  const safeName = sanitizeFileName(fileName);
  const fileKey = `avatars/${crypto.randomUUID()}-${safeName}`;

  const command = new PutObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: fileKey,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: UPLOAD_URL_TTL_SECONDS,
  });

  return { uploadUrl, fileKey };
};

/**
 * Converts a stored S3 object key (e.g. `avatars/...`) into a pre-signed
 * GET URL so private S3 avatars render securely in the browser.
 */
exports.resolveImageUrl = async (storedValue) => {
  if (!storedValue) return "";
  if (
    storedValue.startsWith("http://") ||
    storedValue.startsWith("https://") ||
    storedValue.startsWith("data:")
  ) {
    return storedValue;
  }
  if (!S3_BUCKET_NAME) return storedValue;

  const command = new GetObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: storedValue,
  });

  return getSignedUrl(s3Client, command, {
    expiresIn: AVATAR_READ_TTL_SECONDS,
  });
};

/**
 * Uploads an Excel export buffer to S3 under `exports/<userId>/`
 * and returns a short-lived pre-signed attachment download URL.
 */
exports.uploadExcelAndGetUrl = async ({ userId, fileName, buffer }) => {
  ensureBucketConfigured();

  const fileKey = `exports/${userId}/${Date.now()}-${sanitizeFileName(fileName)}`;

  await s3Client.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: fileKey,
      Body: buffer,
      ContentType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );

  const getCommand = new GetObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: fileKey,
    ResponseContentDisposition: `attachment; filename="${sanitizeFileName(fileName)}"`,
  });

  const downloadUrl = await getSignedUrl(s3Client, getCommand, {
    expiresIn: DOWNLOAD_URL_TTL_SECONDS,
  });

  return { downloadUrl, fileKey };
};
