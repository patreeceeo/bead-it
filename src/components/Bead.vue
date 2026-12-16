<script setup lang="ts">
    import Color from "colorjs.io";
    defineProps<{
	colorCode: String,
    }>();

    const black = new Color("black");
    const white = new Color("white");

    function useLightText(colorCode) {
	if(!colorCode) return false;
	const color = new Color(colorCode);
	const whiteContrast = color.contrast(white, "APCA"), blackContrast = color.contrast(black, "APCA");
	return Math.abs(whiteContrast) > Math.abs(blackContrast);
    }

</script>
<style scoped>
.bead {
    width: var(--bead-width);
    height: var(--bead-height);
    border-radius: calc(var(--bead-width) / 3);

    display: flex;
    align-items: center;
    justify-content: center;
    color: black;
    font-size: 0.75rem;

    outline: 1px dotted grey;

    user-select: none;
}

.lightText {
    color: white;
}
</style>
<template>
    <div :class="{bead: true, lightText: useLightText(colorCode)}" :style="`background-color: ${colorCode}`"><slot></slot></div>
</template>
