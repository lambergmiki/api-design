/**
 * @file Pinia store for authentication state.
 * Stores the JWT token in memory and provides auth-related actions.
 * @see https://pinia.vuejs.org/core-concepts/
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

/**
 * Auth store using Pinia's setup store syntax, which mirrors Vue 3's Composition API.
 * defineStore takes a unique store ID and a setup function.
 * @see https://pinia.vuejs.org/core-concepts/#setup-stores
 */
export const useAuthStore = defineStore('auth', () => {
  // token is set as a reactive and mutable ref object, initally null
  const token = ref<string | null>(null);

  /**
   * computed() derives a reactive value from other reactive state.
   * Recalculates automatically when token.value changes.
   * !! coerces the token string to a boolean,
   * e.g. null → false, string → true, so a string returns truthy and is therefore authenticated.
   */
  const isAuthenticated = computed(() => !!token.value);

  /**
   * Stores the JWT token and removes it from the URL bar.
   * window.history.replaceState replaces the current URL entry without
   * triggering a page reload, stripping the ?token= query parameter.
   * @param {string} rawToken - The JWT token string from the OAuth callback
   */
  function setToken(rawToken: string) {
    token.value = rawToken; // assign the raw token string to the reactive value token
  }

  function logout() {
    token.value = null;
  }

  // Expose state and actions to components
  return { token, isAuthenticated, setToken, logout };
});
