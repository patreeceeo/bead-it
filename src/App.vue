<script setup lang="ts">
import {initialize, addStateUpdateCallback, runStateUpdateCallbacks, serialize, deserialize} from "./lib/state.ts";
import {getInitialState, getHeight, getWidth} from "./state.ts";
import BeadDesigner from "./components/BeadDesigner.vue";
import {syncStyle} from "./viewHelpers.ts";

const storedDesign = localStorage.getItem("design");
if(!storedDesign) {
    initialize(getInitialState());
} else {
    deserialize(storedDesign);
}

addStateUpdateCallback(() => syncStyle(getWidth(), getHeight()));
addStateUpdateCallback(() => {
    localStorage.setItem("design", serialize())
});

runStateUpdateCallbacks();

</script>

<template>
  <BeadDesigner />
</template>
