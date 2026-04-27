<script lang="ts" setup>
/**
 * @file Bar chart displaying top N games by positive ratings.
 * Possible to sort games by genre, and paginate between games in incrmene tson fo 10.
 * @see https://www.chartjs.org/docs/latest/charts/bar.html
 */
import { onMounted, ref, watch } from 'vue';
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import { useGamesQuery } from '../composables/useGamesQuery';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const { games, loading, error, fetchGames } = useGamesQuery();

/** References to the canvas element Chart.js renders into
 * and optional filter when fetching games, respectively.
 */
const canvasRef = ref<HTMLCanvasElement | null>(null);

const genreFilter = ref('');
const currentOffset = ref(0);

function nextPage() {
  currentOffset.value += 10;
  fetchGames(10, 'DESC', genreFilter.value, currentOffset.value);
}

function prevPage() {
  if (currentOffset.value === 0) return;
  currentOffset.value -= 10;
  fetchGames(10, 'DESC', genreFilter.value, currentOffset.value);
}

/** Holds the Chart.js instance so it can be destroyed before re-rendering */
let chartInstance: Chart | null = null;

// Fetch top 10 games sorted by positive ratings on mount
onMounted(() => fetchGames(10, 'DESC'));

/**
 * Debouncing to prevent excessive API requests.
 * Listens to keystrokes by the user, delay set to 1.2 seconds,
 * timer resetting after each keystroke and ultimately updating the graph
 * when the user stops typing.
 * ReturnType is necessary for independence from platforms (e.g. Node, browser, Jest etc.)
 */
let debounceTimer: ReturnType<typeof setTimeout>;

watch(genreFilter, (newValue) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    currentOffset.value = 0; // Reset pagination for new genre loads
    fetchGames(10, 'DESC', newValue);
  }, 1200);
});

watch(games, (newGames) => {
  if (!canvasRef.value || !newGames.length) return;

  // Destroy previous instance to avoid canvas reuse errors
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(canvasRef.value, {
    type: 'bar',
    data: {
      // Extract game names as x-axis labels
      labels: newGames.map((g) => g.name),
      datasets: [
        {
          label: 'Positive Ratings',
          // Extract positive_ratings as bar values
          data: newGames.map((g) => g.positive_ratings),
          backgroundColor: 'rgba(35, 134, 54, 0.8)',
        },
      ],
    },
    options: {
      indexAxis: 'y', // Render as horizontal bar chart
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          ticks: {
            color: '#f8f8f2',
            font: {
              size: 12,
            },
          },
        },
        x: {
          ticks: {
            color: '#f8f8f2',
          },
        },
      },
      plugins: {
        tooltip: { enabled: true }, // Show values on hover
      },
    },
  });
});
</script>

<template>
  <div style="width: 100%; height: 650px">
    <p v-if="loading">Loading...</p>
    <p v-else-if="error">{{ error }}</p>
    <p>
      Feel free to explore the most popular games by genre. Need inspiration? Try "Indie", "RPG" or
      "Strategy"!
    </p>
    <input v-model="genreFilter" placeholder="Enter genre here" />
    <button @click="prevPage">Previous</button>
    <button @click="nextPage">Next</button>

    <canvas ref="canvasRef" />
  </div>
</template>
