/**
 * @file Pinia store for authentication state.
 * Stores the JWT token in localStorage and provides auth-related actions.
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  // rehydrated from localStorage on page load to persist session across refreshes
  const token = ref<string | null>(localStorage.getItem('token'));
  const sessionExpired = ref(false);

  function decodeTokenPayload(rawToken: string): { exp: number } | null {
    try {
      // JWT is three base64 segments separated by dots: header.payload.signature
      // Split on '.' and take index 1 to get the payload segment
      const base64Payload = rawToken.split('.')[1];
      if (!base64Payload) return null;

      // atob() is a browser built-in that decodes a base64 string to plain text
      const decoded = atob(base64Payload);

      // Parse the decoded string into a JS object to access its fields
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }

  function isTokenValid(rawToken: string): boolean {
    try {
      const payload = decodeTokenPayload(rawToken);

      if (!payload) return false; // safeguard against undefined token

      // Compares the current timestamp with the token's timestamp.
      // If timestamp of now is less than the timestamp of the token's, it returns true.
      return Date.now() / 1000 < payload.exp;
    } catch {
      // If anything fails (malformed token, missing exp), treat as invalid
      return false;
    }
  }

  /**
   * computed() derives a reactive value from other reactive state.
   * Recalculates automatically when token.value changes.
   * !! coerces the token string to a boolean,
   * e.g. null → false, string → true, so a string returns truthy and is therefore authenticated.
   */
  const isAuthenticated = computed(() => !!token.value && isTokenValid(token.value));

  /**
   * Stores the JWT token and removes it from the URL bar.
   * window.history.replaceState replaces the current URL entry without
   * triggering a page reload, stripping the ?token= query parameter.
   * @param {string} rawToken - The JWT token string from the OAuth callback
   */
  function setToken(rawToken: string) {
    token.value = rawToken; // assign the raw token string to the reactive value token
    localStorage.setItem('token', rawToken);

    const payload = decodeTokenPayload(rawToken);
    if (!payload) return;
  }

  function logout() {
    token.value = null;
    localStorage.removeItem('token');
  }

  // Poll every 60 seconds to check if the token has expired
  setInterval(() => {
    if (token.value && !isTokenValid(token.value)) {
      sessionExpired.value = true;
      logout();
    }
  }, 60_000);

  // Expose state and actions to components
  return { token, isAuthenticated, sessionExpired, setToken, logout };
});
