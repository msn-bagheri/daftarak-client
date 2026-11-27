import { ref } from 'vue';
import { API_BASE_URL } from '../config/api';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  date_joined?: string;
}

const STORAGE_KEY = 'daftarak_auth_user';

const getInitialUser = (): UserProfile | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const currentUser = ref<UserProfile | null>(getInitialUser());
const isAuthenticated = ref<boolean>(!!currentUser.value);
const isLoading = ref<boolean>(false);
const authError = ref<string | null>(null);

function extractErrorMessage(data: any, fallback: string): string {
  if (data?.result && typeof data.result === 'object') {
    const flattened = Object.values(data.result).flat().join(' ');
    if (flattened) return flattened;
  }
  return data?.message || fallback;
}

export function useAuth() {
  const clearError = () => {
    authError.value = null;
  };

  const setSessionUser = (user: UserProfile) => {
    currentUser.value = user;
    isAuthenticated.value = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  };

  const checkAuth = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/core/auth/me/`, {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.result?.is_authenticated && data.result?.user) {
          setSessionUser(data.result.user);
          return;
        }
      }
    } catch {
      // Graceful fallback if offline
    }
    if (!localStorage.getItem(STORAGE_KEY)) {
      currentUser.value = null;
      isAuthenticated.value = false;
    }
  };

  const sendOtp = async (phone: string, purpose: 'register' | 'reset_password'): Promise<boolean> => {
    isLoading.value = true;
    authError.value = null;
    try {
      const res = await fetch(`${API_BASE_URL}/api/core/auth/send-otp/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone, purpose }),
      });
      const data = await res.json();
      if (!res.ok) {
        authError.value = extractErrorMessage(data, 'ارسال کد تایید ناموفق بود.');
        return false;
      }
      return true;
    } catch {
      authError.value = 'خطا در برقراری ارتباط با سرور.';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const login = async (phone: string, password: string): Promise<boolean> => {
    isLoading.value = true;
    authError.value = null;
    try {
      const res = await fetch(`${API_BASE_URL}/api/core/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        authError.value = extractErrorMessage(data, 'شماره موبایل یا رمز عبور اشتباه است.');
        return false;
      }
      setSessionUser(data.result);
      return true;
    } catch {
      authError.value = 'خطا در برقراری ارتباط با سرور.';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const register = async (
    phone: string,
    otpCode: string,
    password: string,
    passwordConfirm: string
  ): Promise<boolean> => {
    isLoading.value = true;
    authError.value = null;
    try {
      const res = await fetch(`${API_BASE_URL}/api/core/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          phone,
          otp_code: otpCode,
          password,
          password_confirm: passwordConfirm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        authError.value = extractErrorMessage(data, 'خطا در ثبت‌نام کاربر.');
        return false;
      }
      setSessionUser(data.result);
      return true;
    } catch {
      authError.value = 'خطا در برقراری ارتباط با سرور.';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const resetPassword = async (
    phone: string,
    otpCode: string,
    newPassword: string,
    newPasswordConfirm: string
  ): Promise<boolean> => {
    isLoading.value = true;
    authError.value = null;
    try {
      const res = await fetch(`${API_BASE_URL}/api/core/auth/reset-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          phone,
          otp_code: otpCode,
          new_password: newPassword,
          new_password_confirm: newPasswordConfirm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        authError.value = extractErrorMessage(data, 'تغییر رمز عبور ناموفق بود.');
        return false;
      }
      setSessionUser(data.result);
      return true;
    } catch {
      authError.value = 'خطا در برقراری ارتباط با سرور.';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const logout = async () => {
    isLoading.value = true;
    try {
      await fetch(`${API_BASE_URL}/api/core/auth/logout/`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Clear client state anyway
    } finally {
      currentUser.value = null;
      isAuthenticated.value = false;
      localStorage.removeItem(STORAGE_KEY);
      isLoading.value = false;
    }
  };

  return {
    currentUser,
    isAuthenticated,
    isLoading,
    authError,
    clearError,
    sendOtp,
    login,
    register,
    resetPassword,
    logout,
    checkAuth,
  };
}
