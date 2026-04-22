import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import DashboardView from '@/views/DashboardView.vue';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/dashboard', name: 'dashboard', component: DashboardView },
  ],
});

/**
 * Global navigation guard — runs before every route change.
 * If the backend OAuth redirect includes a token in the query string,
 * it is stored in the auth store and the URL is cleaned by redirecting
 * to the dashboard route without the query parameter.
 * `to` is the destination route object, `next` controls navigation.
 */
router.beforeEach((to, from, next) => {
  const token = to.query.token as string | undefined;

  if (token) {
    const auth = useAuthStore();
    auth.setToken(token);

    // force navigation to dashboard and replace current history (URL with query token)
    next({ name: 'dashboard', replace: true });
    return;
  }
  next();
});

export default router;
