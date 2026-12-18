<script setup lang="ts">
import {initialize, addStateUpdateCallback, runStateUpdateCallbacks} from "./lib/state.ts";
import {getInitialState, getHeight, getWidth} from "./state.ts";
import BeadDesigner from "./components/BeadDesigner.vue";
import {syncStyle} from "./viewHelpers.ts";

initialize(getInitialState());

addStateUpdateCallback(() => syncStyle(getWidth(), getHeight()));

runStateUpdateCallbacks();

</script>

<template>
  <BeadDesigner />
</template>
