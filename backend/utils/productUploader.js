const { Storage } = require("@google-cloud/storage");
const sharp = require("sharp");
const path = require("path");

const storageConfig = {};
if (process.env.GCS_KEYFILE_PATH) {
  storageConfig.keyFilename = process.env.GCS_KEYFILE_PATH;
}
if (process.env.GCS_PROJECT_ID) {
  storageConfig.projectId = process.env.GCS_PROJECT_ID;
}

const storage = new Storage(storageConfig);

const bucket = storage.bucket(process.env.GCS_BUCKET_NAME || "prodact-bucket");

const uploadProductToGCS = async (file) => {
  const compressedImageBuffer = await sharp(file.buffer)
    .resize(800, 800, { fit: "inside" })
    .jpeg({ quality: 80 })
    .toBuffer();

  const fileName = `${Date.now()}-${file.originalname}`;
  const blob = bucket.file(fileName);
  const blobStream = blob.createWriteStream({
    resumable: false,
    gzip: true,
  });

  return new Promise((resolve, reject) => {
    blobStream.on("error", reject);
    blobStream.on("finish", () => {
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${blob.name}`;
      resolve({
        publicUrl,
        fileName: blob.name,
      });
    });
    blobStream.end(compressedImageBuffer);
  });
};
const generateSignedUrl = async (fileName, expirationMinutes = 60) => {
  try {
    const options = {
      version: "v4",
      action: "read",
      expires: Date.now() + expirationMinutes * 60 * 1000, // تحويل الدقائق إلى ميلي ثانية
    };

    const [url] = await bucket.file(fileName).getSignedUrl(options);
    return url;
  } catch (error) {
    console.error("Error generating signed URL:", error);
    throw error;
  }
};

module.exports = { uploadProductToGCS, generateSignedUrl };
