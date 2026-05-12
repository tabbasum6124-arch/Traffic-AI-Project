// Apna Backend IP yahan update karein. 
// Agar mobile real physical phone pe chala rahe hain (via Expo), to apna Wi-Fi IPv4 address use karein.
// Agar Android Emulator use kar rahe hain, to '10.0.2.2' use karein.
// Example: const BASE_URL = 'http://192.168.100.9:5000/api';
const BASE_URL = 'http://192.168.100.9:5000/api';

export const fetchTrafficStatus = async (sourceType = 'webcam') => {
  try {
    const response = await fetch(`${BASE_URL}/traffic/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source_type: sourceType,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const uploadTrafficSource = async (fileUri, mimeType, fileName) => {
  try {
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      type: mimeType || 'image/jpeg',
      name: fileName || 'upload.jpg',
    });

    const response = await fetch(`${BASE_URL}/traffic/status-upload`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Server returned status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Upload Error:', error);
    throw error;
  }
};

export const fetchAnalytics = async () => {
  try {
    const response = await fetch(`${BASE_URL}/traffic/analytics`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Server returned status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Analytics Fetch Error:', error);
    throw error;
  }
};
