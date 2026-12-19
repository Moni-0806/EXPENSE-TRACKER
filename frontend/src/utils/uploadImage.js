import { API_PATHS } from "./apiPaths";
import axiosInstance from "./axiosInstance";

/**
 * Requests a pre-signed S3 upload URL from API Gateway/Lambda
 * and uploads the selected image file directly to Amazon S3.
 */
const uploadImage = async (imageFile) => {
  const { data } = await axiosInstance.post(API_PATHS.IMAGE.UPLOAD_IMAGE, {
    fileName: imageFile.name,
    contentType: imageFile.type,
  });

  const { uploadUrl, fileKey } = data;
  if (!uploadUrl || !fileKey) {
    throw new Error("Failed to obtain S3 upload URL.");
  }

  const s3Response = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": imageFile.type,
    },
    body: imageFile,
  });

  if (!s3Response.ok) {
    throw new Error(`S3 upload failed with status ${s3Response.status}`);
  }

  return { imageUrl: fileKey };
};

export default uploadImage;
