<script setup lang="ts">
    defineProps<{
	label: String,
    }>();
</script>

<style>

button {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    border: 0.25rem outset;
    background-color: lightgrey;

    &:active, &.active {
	border: 0.25rem inset;
    }
}
.label {
    font-size: 0.5rem;
}

</style>
<template>
    <button><slot></slot><span class="label">{{label}}</span></button>
</template>
