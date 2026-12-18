<script setup lang="ts">
import {runStateUpdateCallbacks} from "./lib/state.ts";
import BeadDesigner from './components/BeadDesigner.vue'
runStateUpdateCallbacks();
</script>

<template>
  <BeadDesigner />
</template>
