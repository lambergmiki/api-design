<script setup lang="ts"></script>

<template>
  <nav class="nav">
    <div class="nav__items">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/Dashboard">Dashboard</RouterLink>
    </div>
  </nav>
  <RouterView />
</template>
