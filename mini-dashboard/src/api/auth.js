import { apiClient } from './client.js';

const DEFAULT_KAKAO_REDIRECT_ORIGINS = 'http://localhost:5173,https://zero100.maskiai.site';

export function kakaoRedirectUri(origin) {
  return new URL('/auth/kakao/callback', origin).href;
}

export function isKakaoRedirectOriginAllowed(origin) {
  let currentOrigin;
  try {
    currentOrigin = new URL(origin).origin;
  } catch {
    return false;
  }

  const configuredOrigins =
    import.meta.env.VITE_KAKAO_REDIRECT_ORIGINS || DEFAULT_KAKAO_REDIRECT_ORIGINS;
  return configuredOrigins.split(',').some((value) => {
    try {
      return new URL(value.trim()).origin === currentOrigin;
    } catch {
      return false;
    }
  });
}

export async function login(credentials) {
  const { data } = await apiClient.post('/api/auth/login', credentials);
  if (!data?.data?.accessToken) throw new Error('로그인 응답이 올바르지 않습니다.');
  return data.data.accessToken;
}
export async function signup(values) {
  await apiClient.post('/api/auth/signup', values);
}
// React StrictMode에서도 일회용 인가코드를 한 번만 교환합니다.
const kakaoRequests = new Map();
export function exchangeKakaoCode(code, redirectUri) {
  if (!kakaoRequests.has(code))
    kakaoRequests.set(
      code,
      apiClient.get('/api/auth/kakao/redirect', { params: { code, redirect_uri: redirectUri } }),
    );
  return kakaoRequests.get(code);
}
