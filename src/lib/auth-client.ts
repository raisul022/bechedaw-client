import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: 'include',
  },
});

export async function getJwtToken(): Promise<string | null> {
  try {
    const res = await authClient.token();
    if (res.data?.token) {
      return res.data.token;
    }
    return null;
  } catch {
    return null;
  }
}
