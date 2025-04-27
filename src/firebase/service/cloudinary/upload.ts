import axios from 'axios';

export const uploadFileToCloudinary = async (fileUri: string): Promise<string> => {
  const data = new FormData();

  data.append('file', {
    uri: fileUri,
    type: 'image/jpeg', // Chỉnh sửa nếu file của bạn có định dạng khác
    name: 'upload.jpg', // Tên file tải lên
  } as any);

  data.append('upload_preset', 'storage-kiot'); // Chỉnh sửa preset của bạn nếu cần
  data.append('cloud_name', 'daaps7qwq'); // Thay thế bằng cloud_name thực tế của bạn

  try {
    const response = await axios.post('https://api.cloudinary.com/v1_1/daaps7qwq/upload', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.secure_url; // Trả về URL đã tải lên
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

export const uploadMultipleFilesToCloudinary = async (fileUris: string[]): Promise<string[]> => {
  try {
    if (!fileUris || fileUris.length === 0) {
      throw new Error('Không có file nào được cung cấp để upload');
    }

    // Sử dụng Promise.all để upload nhiều file cùng lúc
    const uploadPromises = fileUris.map(async (fileUri) => {
      try {
        const data = new FormData();

        data.append('file', {
          uri: fileUri,
          type: 'image/jpeg',
          name: `upload-${Date.now()}.jpg`,
        } as any);

        // Thêm các tham số để nén và tối ưu ảnh
        data.append('upload_preset', 'storage-kiot');
        data.append('cloud_name', 'daaps7qwq');
        data.append('quality', 'auto:best');
        data.append('fetch_format', 'auto');
        data.append('compression', 'max');
        data.append('flags', 'lossy');

        const response = await axios.post(
          'https://api.cloudinary.com/v1_1/daaps7qwq/upload',
          data,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );

        // Kiểm tra và xác thực response
        if (!response.data || !response.data.secure_url) {
          throw new Error(`Không nhận được URL từ Cloudinary cho file ${fileUri}`);
        }

        // console.log(`Upload thành công file: ${fileUri} -> ${response.data.secure_url}`);
        return response.data.secure_url;
      } catch (error) {
        console.error(`Lỗi khi upload file ${fileUri}:`, error);
        return null;
      }
    });

    // Chờ tất cả các file upload xong và lọc các URL hợp lệ
    const uploadedUrls = await Promise.all(uploadPromises);
    const validUrls = uploadedUrls.filter((url): url is string => url !== null);

    if (validUrls.length === 0) {
      throw new Error('Không có file nào được upload thành công');
    }

    // console.log('Tất cả các URL hợp lệ:', validUrls);
    return validUrls;
  } catch (error) {
    console.error('Lỗi khi upload nhiều files:', error);
    throw error;
  }
};
