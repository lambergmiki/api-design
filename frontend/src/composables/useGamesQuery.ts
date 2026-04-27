/**
 * @file Composable for fetching multiple games from the GraphQL API.
 * @see https://vuejs.org/guide/reusability/composables.html
 */
import { ref } from 'vue';
import gamesQuery from '../queries/gamesQuery';

export function useGamesQuery() {
  const games = ref<any[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchGames(limit = 10, sortOrder = 'DESC', genre = '', offset = 0) {
    loading.value = true;
    error.value = null;
    try {
      const response = await fetch(import.meta.env.VITE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: gamesQuery,
          variables: { limit, sortOrder, genre, offset },
        }),
      });

      const json = await response.json();
      if (json.errors) {
        error.value = json.errors[0].message;
        return;
      }

      games.value = json.data.games.games;
    } catch (err) {
      error.value = 'Failed to reach the API';
    } finally {
      loading.value = false;
    }
  }

  return { games, loading, error, fetchGames };
}
