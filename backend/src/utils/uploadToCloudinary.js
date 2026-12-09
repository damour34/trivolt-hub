import cloudinary from "../config/cloudinary.js";

export function uploadToCloudinary(buffer, folder = "trivolt-hub/updates") {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    uploadStream.end(buffer);
  });
}

// Turns a Cloudinary image URL back into its public_id,
// e.g. .../upload/v123/trivolt-hub/updates/abc.jpg -> trivolt-hub/updates/abc
export function getPublicIdFromUrl(url) {
  try {
    const { pathname } = new URL(url);
    const afterUpload = pathname.split("/upload/")[1];
    if (!afterUpload) return null;

    const withoutVersion = afterUpload.replace(/^v\d+\//, "");
    return decodeURIComponent(withoutVersion.replace(/\.[^/.]+$/, ""));
  } catch {
    return null;
  }
}

// Deletes images from Cloudinary. Never throws: a failed cleanup is
// logged but must not break the request.
export async function deleteFromCloudinary(urls = []) {
  for (const url of urls) {
    const publicId = getPublicIdFromUrl(url);
    if (!publicId) continue;

    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (err) {
      console.error("Cloudinary delete failed:", publicId, err.message);
    }
  }
}