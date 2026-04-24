<script lang="ts" setup>
/**
 * @file Bar chart displaying top N games by positive ratings.
 * Hardcoded, non-interactive first draft.
 * @see https://www.chartjs.org/docs/latest/charts/bar.html
 */
import { onMounted, ref, watch } from 'vue';
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import { useGamesQuery } from '../composables/useGamesQuery';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const { games, loading, error, fetchGames } = useGamesQuery();

/** Reference to the canvas element Chart.js renders into */
const canvasRef = ref<HTMLCanvasElement | null>(null);

/** Holds the Chart.js instance so it can be destroyed before re-rendering */
let chartInstance: Chart | null = null;

// Fetch top 10 games sorted by positive ratings on mount
onMounted(() => fetchGames(10, 'DESC'));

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
    <canvas ref="canvasRef" />
  </div>
</template>
