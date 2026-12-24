const { Storage } = require('@google-cloud/storage');
const path = require('path');
const sharp = require('sharp');

// Use Application Default Credentials (ADC) or GOOGLE_APPLICATION_CREDENTIALS env var
// Never hardcode keyfile paths in source code
const projectId = process.env.GCP_PROJECT_ID;
const bucketName = process.env.GCP_BUCKET_NAME;

if (!projectId || !bucketName) {
  throw new Error('GCP_PROJECT_ID and GCP_BUCKET_NAME must be set in environment');
}

const storage = new Storage({
  projectId: projectId,
});
const bucket = storage.bucket(bucketName);

const uploadToGCS = async (file) => {
  try {
    const compressedImageBuffer = await sharp(file.buffer)
      .resize(800, 800, { fit: 'inside' })
      .jpeg({ quality: 80 })
      .toBuffer();
    const fileName = `${Date.now()}-${file.originalname}`;
    const blob = bucket.file(fileName);
    const blobStream = blob.createWriteStream({
      resumable: false,
      gzip: true,
    });
    return new Promise((resolve, reject) => {
      blobStream.on('error', reject);
      blobStream.on('finish', () => {
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${blob.name}`;
        resolve({
          publicUrl,
          fileName: blob.name,
        });
      });
      blobStream.end(compressedImageBuffer);
    });
  } catch (error) {
    console.error('Error uploading to GCS:', error);
    throw error;
  }
};

const generateSignedUrl = async (fileName, expirationMinutes = 60) => {
  try {
    const options = {
      version: 'v4',
      action: 'read',
      expires: Date.now() + expirationMinutes * 60 * 1000,
    };

    const [url] = await bucket.file(fileName).getSignedUrl(options);
    return url;
  } catch (error) {
    console.error('Error generating signed URL:', error);
    throw error;
  }
};

module.exports = { uploadToGCS, generateSignedUrl };
