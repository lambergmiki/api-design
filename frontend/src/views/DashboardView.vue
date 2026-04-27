<script lang="ts" setup>
import TopGamesChart from './TopGamesChart.vue';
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

    <TopGamesChart v-if="auth.isAuthenticated" />
    <h3 v-else-if="auth.sessionExpired">Session expired, log in again to see the graph.</h3>
    <h3 v-else>You need to be logged in to see the secret graph!</h3>
  </main>
</template>

<style scoped>
.dashboard-login {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  width: fit-content;
  margin: 40px 10px 40px;
  border: 2px solid var(--dark-green);
  border-radius: 6px;
  background-color: #0d1117;
  box-shadow:
    0 0 0 1px rgba(35, 134, 54, 0.3),
    0 4px 12px rgba(0, 0, 0, 0.4);
  position: relative;
}

.dashboard-login label {
  color: white;
}

.dashboard-login button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background-color: var(--dark-green);
  color: #ffffff;
  border: 1px solid rgba(240, 246, 252, 0.1);
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.dashboard-login button:hover {
  background-color: var(--green);
}
</style>
