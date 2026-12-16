<script lang="ts" setup>
    import Bead from "./Bead.vue";
    import {runStateUpdateCallbacks, getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, clear, undo, canUndo, getWidth, getHeight, setWidth, setHeight} from "../state.ts";
    runStateUpdateCallbacks();
</script>

<style scoped>
#canvas {
    display: flex;
    flex-direction: row;
    flex-wrap: balance;

    width: calc(var(--width) * var(--bead-width));
    height: calc(var(--height) * var(--bead-height));
}

#toolbar {
    position: sticky;
    top: 0;
    background-color: Canvas;
    outline: 1px dotted gray;
    padding: 0.25rem;
}
</style>


<template>
    <div id="toolbar">
	<div>
	    <label>width: <input type="number" @change="setWidth" :value="getWidth()" min="0"/></label>
	<div>
	</div>
	    <label>height: <input type="number" @change="setHeight" :value="getHeight()" min="0"/></label>
	</div>
	<button @click="clear">clear</button>
	<button @click="undo" :disabled="!canUndo()">undo</button>
	<table>
	    <tbody>
		<tr>
		    <td v-for="(count, index) in getColorsUsed()">
			<Bead :color-code="getColorName(index + 1)">
			&times;{{count}}
			</Bead>
		    </td>
		</tr>
	    </tbody>
	</table>
    </div>
    <section id="canvas" @pointerdown="pointerdown" @pointerleave="pointerleave" @pointerup="pointerleave">
	<Bead v-for="(bead, index) in getBeads()" :color-code="getColorName(bead)" @pointerover="pointerover(index)"/>
    </section>
</template>
