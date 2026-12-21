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
    overflow: hidden;

    background-color: var(--color);
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: center;
    color: black;
    font-size: 0.75rem;

    user-select: none;

    position: relative;
}

.effect {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    width: var(--bead-width);
    height: var(--bead-height);
    box-sizing: border-box;
    border-top: calc(var(--bead-width) / 4) solid var(--highlight-color);
    border-left: calc(var(--bead-width) / 4) solid var(--highlight-color);
    border-bottom: calc(var(--bead-width) / 4) solid var(--shadow-color);
    border-right: calc(var(--bead-width) / 4) solid var(--shadow-color);
    filter: blur(3px);
}

.inner {
    position: relative;
    z-index: 1;
}

.lightText {
    color: white;
}

.transparent {
    background-image: conic-gradient(rgba(0, 0, 0, 0.1) 25%, transparent 0 50%, rgba(0, 0, 0, 0.1) 0 75%, transparent 0);
    border-radius: 0;
    border: none;

    .effect {
	display: none;
    }
}
</style>
<template>
    <div :class="{bead: true, lightText: useLightText(colorCode), transparent: colorCode === 'transparent'}" :x-color="colorCode"><div class="effect"></div><div class="inner"><slot></slot></div></div>
</template>
