<script setup lang="ts">
    defineProps<{
	colorCode: String
    }>();
</script>
<style scoped>
.bead {
    width: var(--button-width);
    height: var(--button-height);

    outline: 1px dotted grey;

    user-select: none;
}
</style>
<template>
    <div class="bead" :style="`background-color: ${colorCode}`"></div>
</template>
