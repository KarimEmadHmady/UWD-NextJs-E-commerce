export interface ProfileData {
  id?: number;
  username?: string;
  email?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  roles?: string[];
  avatar_url?: string | null;
  registered_date?: string;
}

export interface UpdateProfileData {
  username?: string;
  email?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export const getProfile = async (token: string): Promise<ProfileData> => {
  const response = await fetch(`${API_BASE}/account`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }

  const result = await response.json();
  return result.data || result;
};

export const updateAvatar = async (avatarData: string | File, token: string): Promise<{ avatar_url: string }> => {
  const formData = new FormData();
  
  if (typeof avatarData === 'string') {
    // If it's a URL/base64 string, send it as a field
    formData.append('avatar', avatarData);
  } else {
    // If it's a File object, append it directly
    formData.append('avatar', avatarData);
  }

  const response = await fetch(`${API_BASE}/account/avatar`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to update avatar');
  }

  const result = await response.json();
  return result.data || result;
};

export const updateProfile = async (data: UpdateProfileData, token: string): Promise<ProfileData> => {
  const response = await fetch(`${API_BASE}/account/update`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update profile');
  }

  const result = await response.json();
  return result.data || result;
};
