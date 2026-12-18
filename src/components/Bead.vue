<script setup lang="ts">
    import Color from "colorjs.io";
    defineProps<{
	colorCode: String,
    }>();

    const black = new Color("black");
    const white = new Color("white");

    function useLightText(colorCode) {
	if(!colorCode) return false;
	if(colorCode === "transparent") return false;
	const color = new Color(colorCode);
	const whiteContrast = color.contrast(white, "APCA"), blackContrast = color.contrast(black, "APCA");
	return Math.abs(whiteContrast) > Math.abs(blackContrast);
    }
</script>
<style scoped>
.bead {
    --color: attr(x-color type(<color>));
    --highlight-color: color-mix(in oklab, var(--color) 50%, white 50%);
    --shadow-color: color-mix(in oklab, var(--color) 80%, black 20%);
    width: var(--bead-width);
    height: var(--bead-height);
    border-radius: calc(var(--bead-width) / 3);

    background-color: var(--color);
    border-top: 2px solid var(--highlight-color);
    border-left: 2px solid var(--highlight-color);
    border-bottom: 2px solid var(--shadow-color);
    border-right: 2px solid var(--shadow-color);
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: center;
    color: black;
    font-size: 0.75rem;

    user-select: none;
}

.lightText {
    color: white;
}

.transparent {
    background-image: conic-gradient(rgba(0, 0, 0, 0.1) 25%, transparent 0 50%, rgba(0, 0, 0, 0.1) 0 75%, transparent 0);
    border-radius: 0;
    border: none;
}
</style>
<template>
    <div :class="{bead: true, lightText: useLightText(colorCode), transparent: colorCode === 'transparent'}" :x-color="colorCode"><slot></slot></div>
</template>
