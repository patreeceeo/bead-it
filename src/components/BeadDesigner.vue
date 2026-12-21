<script lang="ts" setup>
    import {ref} from "vue";
    import Bead from "./Bead.vue";
    import Button from "./Button.vue";
    import ColorPickerDialog from "./ColorPickerDialog.vue";
    import {undo, canUndo } from "../lib/state.ts";
    import {getNumberFromEventTarget, getBooleanFromEventTarget} from "../lib/domEvent.ts";
    import {getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, clear, getWidth, getHeight, setWidth, setHeight, getPrimaryColor, setPrimaryColor, inDesignMode, toggleDesignMode, restorePrimaryColor} from "../state.ts";
    import {groupBeads} from "../viewHelpers.ts";
    import {Play, RotateCcwClock, MopSparkles, Eraser, Brush} from "@lucide/vue";
    const colorPickerDialog = ref();
</script>

<style scoped>
#canvas {
    display: flex;
    flex-direction: column;

    width: calc(var(--width) * var(--bead-width));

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

.button-group {
    display: flex;
}

</style>


<template>
    <div id="toolbar">
	<div>
	    <label>width: <input type="number" @change="setWidth(getNumberFromEventTarget($event, getWidth()))" :value="getWidth()" min="1"/></label>
	<div>
	</div>
	    <label>height: <input type="number" @change="setHeight(getNumberFromEventTarget($event, getHeight()))" :value="getHeight()" min="1"/></label>
	</div>
	<div class="button-group">
	<Button @click="toggleDesignMode" :class="{active: !inDesignMode()}" label="make"><Play size="1rem"/></Button>
	<Button v-if="inDesignMode()" @click="clear" label="clear"><MopSparkles size="1rem"/></Button>
	<Button v-if="inDesignMode()" @click="undo" :disabled="!canUndo()" label="undo"><RotateCcwClock size="1rem"/></Button>
	<Button v-if="inDesignMode()" :class="{active: getPrimaryColor() !== 0}" @click="restorePrimaryColor" label="paint"><Brush size="1rem"/></Button>
	<Button v-if="inDesignMode()" :class="{active: getPrimaryColor() === 0}" @click="setPrimaryColor(0)" label="erase"><Eraser size="1rem"/></Button>
	</div>
	<table id="colorPalette" v-if="getPrimaryColor() !== 0">
	    <tbody>
		<tr>
		    <td v-if="inDesignMode()">
			<Bead :color-code="getColorName(getPrimaryColor())" @click="getPrimaryColor() > 0 && colorPickerDialog.showModal()"><Brush size=".75rem"/></Bead>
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
	<div :class="{beadGroup: true, visuallySeparate: !inDesignMode()}" v-for="group in groupBeads(getBeads(), getWidth())">
	<Bead v-for="(bead, index) in group.beads" :color-code="getColorName(bead)" @pointerover="pointerover(index + group.startIndex)" @pointerdown="pointerdown(index + group.startIndex)"/>
	</div>
    </section>
    <ColorPickerDialog ref="colorPickerDialog" />
</template>
