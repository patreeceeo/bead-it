<script setup lang="ts">
    import BeadDesigner from "./components/BeadDesigner.vue";
    import ServerStatus from "./components/ServerStatus.vue";
    import {onErrorCaptured, ref, Suspense} from "vue";

    const loaded = ref(false);
    const loadFailed = ref(false);
    onErrorCaptured(() => {
	if(!loaded.value) loadFailed.value = true;
    });
</script>

<template>
    <p v-if="loadFailed">Couldn't load this design. <a href="/">Start a new one</a></p>
    <Suspense v-else @resolve="loaded = true">
	<BeadDesigner />
    </Suspense>
    <ServerStatus />
</template>
