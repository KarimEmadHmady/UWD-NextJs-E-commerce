// src/services/authService.ts 
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
}

export interface LocationCheckResponse {
  success: boolean;
  message: string;
  data?: any;
}

export const checkLocation = async (location: LocationData): Promise<LocationCheckResponse> => {
  try {
    // Validate location data
    if (!location.latitude || !location.longitude) {
      return {
        success: false,
        message: 'Invalid location data'
      };
    }

    // Use form-data instead of JSON
    const formData = new FormData();
    formData.append('lat', String(location.latitude));
    formData.append('long', String(location.longitude));

    const response = await fetch(`${API_BASE}/check/locaion`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    

    if (response.ok) {
      return {
        success: true,
        message: 'Location is within coverage area',
        data: data
      };
    } else {
      // Handle specific API error messages
      let errorMessage = 'Your location is outside our service area';
      
      if (data.message) {
        // Map API error messages to user-friendly messages
        if (data.message.includes('Client outside all regions') || 
            data.message.includes('outside') || 
            data.message.includes('coverage')) {
          errorMessage = 'Your location is outside our service area';
        } else {
          errorMessage = data.message;
        }
      }
      
      return {
        success: false,
        message: errorMessage,
        data: data
      };
    }
  } catch (error) {
    console.error('Location check error:', error);
    return {
      success: false,
      message: 'An error occurred while checking location, please try again'
    };
  }
};

export const registerUser = async (userData: {
  username: string;
  email: string;
  password: string;
  phone_number: string;
  city: string;
  states: string;
  lat?: number;
  long?: number;
  address?: string;
  address_1?: string;
}) => {
  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData), // address_1 سيتم إرساله إذا كان موجود
    });

    const data = await response.json();
    


    if (response.ok) {
      return {
        success: true,
        message: 'Registration successful',
        data: data
      };
    } else {
      // Handle specific API error messages
      let errorMessage = 'Registration failed';
      
      if (data.message) {
        // Map API error messages to user-friendly messages
        if (data.message.includes('Client outside all regions') || 
            data.message.includes('outside') || 
            data.message.includes('coverage')) {
          errorMessage = 'Your location is outside our service area';
        } else {
          errorMessage = data.message;
        }
      }
      
      return {
        success: false,
        message: errorMessage,
        data: data
      };
    }
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      message: 'An error occurred during registration, please try again'
    };
  }
};

export const loginUser = async (loginData: {
  identifier: string; 
  password: string;
}) => {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(loginData),
    });

    const data = await response.json();


    if (response.ok) {
      return {
        success: true,
        message: 'Login successful',
        data: data
      };
    } else {
      let errorMessage = 'Login failed';
      if (data.message) {
        errorMessage = data.message;
      }
      return {
        success: false,
        message: errorMessage,
        data: data
      };
    }
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      message: 'An error occurred during login, please try again'
    };
  }
};

export const forgotPassword = async (phone: string) => {
  try {
    const response = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone }),
    });

    const data = await response.json();

    if (response.ok && data.success !== false) {
      return {
        success: true,
        message: data.message || 'Reset OTP sent successfully',
        data: data.data,
      };
    } else {
      return {
        success: false,
        message: data.message || 'Failed to send reset OTP',
        data: data,
      };
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    return {
      success: false,
      message: 'An error occurred while sending OTP, please try again',
    };
  }
};

export const verifyResetOtp = async (phone: string, otp: string) => {
  try {
    const response = await fetch(`${API_BASE}/auth/verify-reset-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone, otp }),
    });

    const data = await response.json();

    if (response.ok && data.success !== false) {
      return {
        success: true,
        message: data.message || 'OTP verified successfully',
        data: data.data,
      };
    } else {
      return {
        success: false,
        message: data.message || 'Invalid OTP code',
        data: data,
      };
    }
  } catch (error) {
    console.error('Verify OTP error:', error);
    return {
      success: false,
      message: 'An error occurred while verifying OTP, please try again',
    };
  }
};

export const resetPassword = async (payload: {
  phone: string;
  reset_token: string;
  new_password: string;
}) => {
  try {
    const response = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (response.ok && data.success !== false) {
      return {
        success: true,
        message: data.message || 'Password reset successfully',
        data: data.data,
      };
    } else {
      return {
        success: false,
        message: data.message || 'Failed to reset password',
        data: data,
      };
    }
  } catch (error) {
    console.error('Reset password error:', error);
    return {
      success: false,
      message: 'An error occurred while resetting password, please try again',
    };
  }
};