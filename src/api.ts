const API_URL = 'http://10.0.2.2:8000/api/auth';

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  fullName: string;
  studentNo: string;
  height: number;
  weight: number;
  age: number;
  gender: string;
  yearLevel: string;
  contactNumber: string;
  goalWeight: number;
  activityLevel?: string; // Optional, for profile updates
};

// Helper to include JWT token in headers
const authHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

// ---------------------
// LOGIN
// ---------------------
export const loginUser = async (studentNo: string, password: string) => {
  const res = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentNo, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Login failed');
  return data;
};

// ---------------------
// REGISTER
// ---------------------
export const registerUser = async (userData: RegisterPayload) => {
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Registration failed');
  return data;
};

// ---------------------
// UPDATE PROFILE
// ---------------------
export const updateProfile = async (
  updates: Partial<RegisterPayload>,
  token: string,
  studentNo: string
) => {
  const res = await fetch(`${API_URL}/profile/${studentNo}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(updates),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Profile update failed');
  return data;
};

// ---------------------
// CHANGE PASSWORD
// ---------------------
export const changePassword = async (
  currentPassword: string,
  newPassword: string,
  token: string
) => {
  const res = await fetch(`${API_URL}/change-password`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Change password failed');
  return data;
};

// ---------------------
// FORGOT PASSWORD
// ---------------------
export const forgotPassword = async (email: string) => {
  const res = await fetch(`${API_URL}/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Forgot password failed');
  return data;
};

// ---------------------
// VERIFY CODE
// ---------------------
export const verifyCode = async (email: string, code: string) => {
  const res = await fetch(`${API_URL}/verify-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Verification failed');
  return data;
};

// ---------------------
// RESET PASSWORD
// ---------------------
export const resetPassword = async (email: string, newPassword: string) => {
  const res = await fetch(`${API_URL}/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, newPassword }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Reset password failed');
  return data;
};

// ---------------------
// DELETE ACCOUNT
// ---------------------
export const deleteAccount = async (token: string, studentNo: string) => {
  const res = await fetch(`${API_URL}/delete/${studentNo}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Delete account failed');
  return data;
};
