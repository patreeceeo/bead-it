<script setup lang="ts">
    import {serverStatus} from "../serverStatus.ts";
    // Small enough for Vite to inline, so it shows even when the server is slow or down
    import spinner from "../assets/spinner.gif";
</script>

<style scoped>
.status {
    position: fixed;
    bottom: 0.5rem;
    right: 0.5rem;
    z-index: 2;
    max-width: min(24rem, calc(100vw - 1rem));
    box-sizing: border-box;
    padding: 0.25rem 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background-color: Canvas;
    outline: 1px dotted gray;
    white-space: pre-line;
    /* Don't get in the way of the beads underneath */
    pointer-events: none;
}

.error {
    color: #b00020;
    outline: 1px solid currentColor;
}

/* Saving is often too quick to see, so fade out slowly */
.fade-leave-active {
    transition: opacity 0.6s ease-in;
}

.fade-leave-to {
    opacity: 0;
}
</style>

<template>
    <div role="status">
	<Transition name="fade">
	    <div v-if="serverStatus" :class="['status', serverStatus.type]">
		<img v-if="serverStatus.type !== 'error'" :src="spinner" alt="" width="16" height="16"/>
		<span>{{serverStatus.message}}</span>
	    </div>
	</Transition>
    </div>
</template>
