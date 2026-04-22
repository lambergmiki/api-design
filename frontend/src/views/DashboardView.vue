<script lang="ts" setup>
import { useAuthStore } from '@/stores/auth';
const auth = useAuthStore();

function oauthLogin() {
  window.location.href = `${import.meta.env.VITE_AUTH_URL}/auth/github`;
}
</script>

<template>
  <main>
    <h1>Dashboard</h1>

    <div class="dashboard-login">
      <label>Sign in with GitHub</label>
      <button v-if="!auth.isAuthenticated" type="button" @click="oauthLogin">Login</button>
      <button v-else @click="auth.logout">Logout</button>
    </div>
  </main>
</template>

<style scoped>
.dashboard-login {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  width: fit-content;
  margin: 40px 10px 10px;
  border: 2px solid #238636;
  border-radius: 6px;
  background-color: #0d1117;
  box-shadow:
    0 0 0 1px rgba(35, 134, 54, 0.3),
    0 4px 12px rgba(0, 0, 0, 0.4);
  position: relative;
}

.dashboard-login label {
  color: #c9d1d9;
}

.dashboard-login button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background-color: #238636;
  color: #ffffff;
  border: 1px solid rgba(240, 246, 252, 0.1);
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.dashboard-login button:hover {
  background-color: #2ea043;
}
</style>
