<script lang="ts" setup>
    import {ref} from "vue";
    import Bead from "./Bead.vue";
    import ColorPickerDialog from "./ColorPickerDialog.vue";
    import {undo, canUndo } from "../lib/state.ts";
    import {getNumberFromEventTarget, getBooleanFromEventTarget} from "../lib/domEvent.ts";
    import {getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, clear, getWidth, getHeight, setWidth, setHeight, getPrimaryColor, setPrimaryColor, shouldUseVisualSeparationOfBeadGroups, setUseVisualSeparationOfBeadGroups} from "../state.ts";
    import {groupBeads} from "../viewHelpers.ts";
    const colorPickerDialog = ref();
</script>

<style scoped>
#canvas {
    display: flex;
    flex-direction: column;

    width: calc(var(--width) * var(--bead-width));
    height: calc(var(--height) * var(--bead-height));

    background-image: conic-gradient(rgba(0, 0, 0, 0.1) 25%, transparent 0 50%, rgba(0, 0, 0, 0.1) 0 75%, transparent 0);
    background-size: var(--bead-width) var(--bead-height);
}

.beadGroup {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;

    &.visuallySeparate {
	border-bottom: 2px solid CanvasText;
	padding-top: calc(0.25rem - 2px);
	padding-bottom: calc(0.25rem - 2px);
    }
}

#toolbar {
    z-index: 1;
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
	    <label>width: <input type="number" @change="setWidth(getNumberFromEventTarget($event, getWidth()))" :value="getWidth()" min="0"/></label>
	<div>
	</div>
	    <label>height: <input type="number" @change="setHeight(getNumberFromEventTarget($event, getHeight()))" :value="getHeight()" min="0"/></label>
	</div>
	<div>
	    <label>Visually separate rows: <input type="checkbox" :checked="shouldUseVisualSeparationOfBeadGroups()" @change="setUseVisualSeparationOfBeadGroups(getBooleanFromEventTarget($event))"></label>
	</div>
	<button @click="clear">clear</button>
	<button @click="undo" :disabled="!canUndo()">undo</button>
	<table id="colorPalette">
	    <tbody>
		<tr>
		    <td>
			<Bead :color-code="getColorName(getPrimaryColor())" @click="getPrimaryColor() > 0 && colorPickerDialog.showModal()">P</Bead>
		    </td>
		    <td>
			<Bead color-code="transparent" @click="setPrimaryColor(0)">E</Bead>
		    </td>
		    <td v-for="(count, index) in getColorsUsed()">
			<Bead :color-code="getColorName(index + 1)" @click="setPrimaryColor(index + 1)">
			&times;{{count}}
			</Bead>
		    </td>
		</tr>
	    </tbody>
	</table>
    </div>
    <section id="canvas" @pointerleave="pointerleave" @pointerup="pointerleave">
	<div :class="{beadGroup: true, visuallySeparate: shouldUseVisualSeparationOfBeadGroups()}" v-for="group in groupBeads(getBeads(), getWidth())">
	<Bead v-for="(bead, index) in group.beads" :color-code="getColorName(bead)" @pointerover="pointerover(index + group.startIndex)" @pointerdown="pointerdown(index + group.startIndex)"/>
	</div>
    </section>
    <ColorPickerDialog ref="colorPickerDialog" />
</template>
