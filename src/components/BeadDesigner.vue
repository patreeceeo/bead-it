<script lang="ts" setup>
    import {ref} from "vue";
    import "color-elements/color-picker";
    import Bead from "./Bead.vue";
    import {runStateUpdateCallbacks, undo, canUndo } from "../lib/state.ts";
    import {getNumberFromEventTarget} from "../lib/domEvent.ts";
    import {getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, clear, getWidth, getHeight, setWidth, setHeight, getPrimaryColor, setPrimaryColor, replaceColor} from "../state.ts";
    runStateUpdateCallbacks();
    const colorPickerDialog = ref();
    const colorPicker = ref();

    function confirmPickedColor() {
	colorPickerDialog.value.close();
	replaceColor(getPrimaryColor(), colorPicker.value.color.toString({format: "hex"}));
    }
</script>

<style scoped>
#canvas {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;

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
	    <label>width: <input type="number" @change="setWidth(getNumberFromEventTarget($event, getWidth()))" :value="getWidth()" min="0"/></label>
	<div>
	</div>
	    <label>height: <input type="number" @change="setHeight(getNumberFromEventTarget($event, getHeight()))" :value="getHeight()" min="0"/></label>
	</div>
	<button @click="clear">clear</button>
	<button @click="undo" :disabled="!canUndo()">undo</button>
	<table id="colorPalette">
	    <tbody>
		<tr>
		    <td>
			<Bead :color-code="getColorName(getPrimaryColor())" @click="getPrimaryColor() > 0 && colorPickerDialog.showModal()">P</Bead>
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
	<Bead v-for="(bead, index) in getBeads()" :color-code="getColorName(bead)" @pointerover="pointerover(index)" @pointerdown="pointerdown(index)"/>
    </section>
    <dialog ref="colorPickerDialog">
	<color-picker ref="colorPicker" v-if="getPrimaryColor() > 0" :color="getColorName(getPrimaryColor())"></color-picker>
	<button @click="confirmPickedColor()">okie</button>
    </dialog>
</template>
