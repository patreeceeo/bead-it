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

    &.painting {
	cursor: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJsdWNpZGUgbHVjaWRlLWJydXNoIHByZXZpZXctaWNvbiI+PHBhdGggZD0ibTExIDEwIDMgMyIvPjxwYXRoIGQ9Ik02LjUgMjFBMy41IDMuNSAwIDEgMCAzIDE3LjVhMi42MiAyLjYyIDAgMCAxLS43MDggMS43OTJBMSAxIDAgMCAwIDMgMjF6Ii8+PHBhdGggZD0iTTkuOTY5IDE3LjAzMSAyMS4zNzggNS42MjRhMSAxIDAgMCAwLTMuMDAyLTMuMDAyTDYuOTY3IDE0LjAzMSIvPjwvc3ZnPg==) 0 25, auto;
    }

    &.erasing {
	cursor: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJsdWNpZGUgbHVjaWRlLWVyYXNlciBwcmV2aWV3LWljb24iPjxwYXRoIGQ9Ik0yMSAyMUg4YTIgMiAwIDAgMS0xLjQyLS41ODdsLTMuOTk0LTMuOTk5YTIgMiAwIDAgMSAwLTIuODI4bDEwLTEwYTIgMiAwIDAgMSAyLjgyOSAwbDUuOTk5IDZhMiAyIDAgMCAxIDAgMi44MjhMMTIuODM0IDIxIi8+PHBhdGggZD0ibTUuMDgyIDExLjA5IDguODI4IDguODI4Ii8+PC9zdmc+) 5 20, auto;
    }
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
    <section id="canvas" :class="{painting: inDesignMode() && getPrimaryColor() !== 0, erasing: inDesignMode() && getPrimaryColor() === 0}" @pointerleave="pointerleave" @pointerup="pointerleave">
	<div :class="{beadGroup: true, visuallySeparate: !inDesignMode()}" v-for="group in groupBeads(getBeads(), getWidth())">
	<Bead v-for="(bead, index) in group.beads" :color-code="getColorName(bead)" @pointerover="pointerover(index + group.startIndex)" @pointerdown="pointerdown(index + group.startIndex)"/>
	</div>
    </section>
    <ColorPickerDialog ref="colorPickerDialog" />
</template>
