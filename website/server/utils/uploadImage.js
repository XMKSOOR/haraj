const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Upload a single image to Cloudinary
 * @param {Buffer} imageBuffer - Image buffer
 * @param {string} folder - Folder name in Cloudinary
 * @returns {Promise<Object>} Upload result
 */
const uploadSingleImage = async (imageBuffer, folder = 'syria-marketplace') => {
  try {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { width: 800, height: 600, crop: 'limit' },
            { quality: 'auto' },
            { fetch_format: 'auto' }
          ]
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              width: result.width,
              height: result.height,
              format: result.format,
              size: result.bytes
            });
          }
        }
      );

      uploadStream.end(imageBuffer);
    });
  } catch (error) {
    console.error('Upload single image error:', error);
    throw new Error('Failed to upload image');
  }
};

/**
 * Upload multiple images to Cloudinary
 * @param {Array} images - Array of image buffers
 * @param {string} folder - Folder name in Cloudinary
 * @returns {Promise<Array>} Array of upload results
 */
const uploadMultipleImages = async (images, folder = 'syria-marketplace') => {
  try {
    const uploadPromises = images.map(imageBuffer => 
      uploadSingleImage(imageBuffer, folder)
    );
    
    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error('Upload multiple images error:', error);
    throw new Error('Failed to upload images');
  }
};

/**
 * Delete image from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<Object>} Deletion result
 */
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Delete image error:', error);
    throw new Error('Failed to delete image');
  }
};

/**
 * Delete multiple images from Cloudinary
 * @param {Array} publicIds - Array of Cloudinary public IDs
 * @returns {Promise<Array>} Array of deletion results
 */
const deleteMultipleImages = async (publicIds) => {
  try {
    const deletePromises = publicIds.map(publicId => 
      deleteImage(publicId)
    );
    
    return await Promise.all(deletePromises);
  } catch (error) {
    console.error('Delete multiple images error:', error);
    throw new Error('Failed to delete images');
  }
};

/**
 * Generate thumbnail URL
 * @param {string} publicId - Cloudinary public ID
 * @param {number} width - Thumbnail width
 * @param {number} height - Thumbnail height
 * @returns {string} Thumbnail URL
 */
const generateThumbnailUrl = (publicId, width = 300, height = 200) => {
  return cloudinary.url(publicId, {
    transformation: [
      { width, height, crop: 'fill' },
      { quality: 'auto' },
      { fetch_format: 'auto' }
    ]
  });
};

/**
 * Generate optimized image URL
 * @param {string} publicId - Cloudinary public ID
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {string} Optimized image URL
 */
const generateOptimizedUrl = (publicId, width = 800, height = 600) => {
  return cloudinary.url(publicId, {
    transformation: [
      { width, height, crop: 'limit' },
      { quality: 'auto' },
      { fetch_format: 'auto' }
    ]
  });
};

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  deleteImage,
  deleteMultipleImages,
  generateThumbnailUrl,
  generateOptimizedUrl
};

