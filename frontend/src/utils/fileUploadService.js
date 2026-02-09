/**
 * File Upload Service
 * Handles converting file to base64 data URL
 */

/**
 * Upload a file - converts to base64 data URL
 * @param {File} file - The file to upload
 * @param {string} folderType - Type of folder: 'photos' or 'documents'
 * @returns {Promise<{success: boolean, data: string}>}
 */
export const uploadFile = async (file, folderType = 'documents') => {
  return new Promise((resolve) => {
    try {
      if (!file) {
        resolve({
          success: false,
          error: 'No file provided',
          data: null
        });
        return;
      }

      const reader = new FileReader();
      
      reader.onload = (e) => {
        resolve({
          success: true,
          data: e.target.result
        });
      };

      reader.onerror = () => {
        resolve({
          success: false,
          error: 'Failed to read file',
          data: null
        });
      };

      reader.readAsDataURL(file);
    } catch (error) {
      resolve({
        success: false,
        error: error.message,
        data: null
      });
    }
  });
};

export default {
  uploadFile
};
