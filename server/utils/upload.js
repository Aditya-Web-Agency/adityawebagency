import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) return cb(null, true);
    cb(new Error("Only JPEG, PNG, WebP, and GIF images are allowed."));
  },
});

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function persistUploadedImage(file) {
  if (!file) throw new Error("No image file provided.");
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials are not configured in server/.env. Project images must upload to Cloudinary."
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "aditya-web-agency/projects",
        resource_type: "image",
      },
      (err, result) => {
        if (err || !result?.secure_url) {
          return reject(err || new Error("Cloudinary upload failed."));
        }
        resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });
}
