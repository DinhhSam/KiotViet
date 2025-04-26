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
