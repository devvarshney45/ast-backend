const { v2: cloudinary } = require('cloudinary');

/**
 * Configures Cloudinary using environment variables and provides
 * a stream upload helper so local files never need to be saved to disk.
 */
function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
  return true;
}

/**
 * Uploads an image Buffer (from Multer memoryStorage) to Cloudinary.
 * @param {Buffer} buffer - Raw image file buffer
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<{ url: string, publicId: string }>}
 */
function uploadBufferToCloudinary(buffer, folder = 'astromadhu/blogs') {
  const configured = configureCloudinary();
  if (!configured) {
    throw new Error(
      'Cloudinary credentials missing in .env (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).'
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

module.exports = { cloudinary, configureCloudinary, uploadBufferToCloudinary };

