<script setup lang="ts">
import {initialize, addStateUpdateCallback, runStateUpdateCallbacks, serialize, deserialize, getState} from "./lib/state.ts";
import {isValid, getInitialState, getHeight, getWidth} from "./state.ts";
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
if(process.env.NODE_ENV === "development") {
    addStateUpdateCallback(() => {
	if(!isValid()) {
	    console.error(`Invalid state:`, JSON.stringify(getState(), null, 4));
	}
    });
}

runStateUpdateCallbacks();

fetch("/api/health").then((r) => r.json()).then((r) => {
    console.log("API Healthcheck", r);
});

</script>

<template>
  <BeadDesigner />
</template>
