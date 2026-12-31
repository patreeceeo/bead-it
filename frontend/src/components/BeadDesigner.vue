<script lang="ts" setup>
    import {ref, watchEffect} from "vue";
    import Bead from "./Bead.vue";
    import Button from "./Button.vue";
    import DesignHeader from "./DesignHeader.vue";
    import ColorPickerDialog from "./ColorPickerDialog.vue";
    import {undo, canUndo } from "../lib/state.ts";
    import {getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, pointermove, clear, getWidth, getHeight, getPrimaryColor, setPrimaryColor, inDesignMode, toggleDesignMode, getActiveTool, setActiveTool} from "../state.ts";
    import {groupBeads, syncStyle} from "../viewHelpers.ts";
    import {loadDesign} from "../persistence.ts";
    import {Play, RotateCcwClock, MopSparkles, Eraser, Brush, Hand} from "@lucide/vue";
    const colorPickerDialog = ref();


    await loadDesign();
    watchEffect(() => syncStyle(getWidth(), getHeight()));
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

    &.shifting {
	cursor: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJsdWNpZGUgbHVjaWRlLWhhbmQgcHJldmlldy1pY29uIj48cGF0aCBkPSJNMTggMTFWNmEyIDIgMCAwIDAtMi0yIDIgMiAwIDAgMC0yIDIiLz48cGF0aCBkPSJNMTQgMTBWNGEyIDIgMCAwIDAtMi0yIDIgMiAwIDAgMC0yIDJ2MiIvPjxwYXRoIGQ9Ik0xMCAxMC41VjZhMiAyIDAgMCAwLTItMiAyIDIgMCAwIDAtMiAydjgiLz48cGF0aCBkPSJNMTggOGEyIDIgMCAxIDEgNCAwdjZhOCA4IDAgMCAxLTggOGgtMmMtMi44IDAtNC41LS44Ni01Ljk5LTIuMzRsLTMuNi0zLjZhMiAyIDAgMCAxIDIuODMtMi44Mkw3IDE1Ii8+PC9zdmc+) 0 0, grab;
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

#colorPalette {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
}

.currentSwatch {
    --bead-width: 3rem;
    --bead-height: 3rem;
}

.swatches {
    display: grid;
    grid-template-columns: repeat(6, var(--bead-width));
    gap: 2px;
}

</style>


<template>
    <Bead style="position: absolute; top: -1000px" id="reference-bead" color-code="blue"/>
    <div id="toolbar">
	<DesignHeader />
	<div class="button-group">
	    <Button @click="toggleDesignMode" :class="{active: !inDesignMode()}" label="make"><Play size="1rem"/></Button>
	    <Button :disabled="!inDesignMode()" @click="clear" label="clear"><MopSparkles size="1rem"/></Button>
	    <Button @click="undo" :disabled="!inDesignMode() || !canUndo()" label="undo"><RotateCcwClock size="1rem"/></Button>
	    <Button :disabled="!inDesignMode()" :class="{active: getActiveTool() === 'paint'}" @click="setActiveTool('paint')" label="paint"><Brush size="1rem"/></Button>
	    <Button :disabled="!inDesignMode()" :class="{active: getActiveTool() === 'erase'}" @click="setActiveTool('erase')" label="erase"><Eraser size="1rem"/></Button>
	    <Button :disabled="!inDesignMode()" :class="{active: getActiveTool() === 'shift'}" @click="setActiveTool('shift')" label="shift"><Hand size="1rem"/></Button>
	</div>
	<div id="colorPalette" v-if="!inDesignMode() || getActiveTool() === 'paint'">
	    <Bead v-if="inDesignMode()" class="currentSwatch" :color-code="getColorName(getPrimaryColor())" @click="getPrimaryColor() > 0 && colorPickerDialog.showModal()"><Brush size="1.5rem"/></Bead>
	    <div class="swatches">
		<Bead v-for="(count, index) in getColorsUsed()" :color-code="getColorName(index + 1)" @click="inDesignMode() && setPrimaryColor(index + 1)">
		&times;{{count}}
		</Bead>
	    </div>
	</div>
    </div>
    <section id="canvas" :class="{painting: inDesignMode() && getActiveTool() === 'paint', erasing: inDesignMode() && getActiveTool() === 'erase', shifting: inDesignMode() && getActiveTool() === 'shift'}" @pointerleave="pointerleave" @pointerup="pointerleave" @pointermove="pointermove">
	<div :class="{beadGroup: true, visuallySeparate: !inDesignMode()}" v-for="group in groupBeads(getBeads(), getWidth())">
	<Bead v-for="(bead, index) in group.beads" :color-code="getColorName(bead)" @pointerover="pointerover(index + group.startIndex)" @pointerdown="pointerdown(index + group.startIndex)"/>
	</div>
    </section>
    <ColorPickerDialog ref="colorPickerDialog" />
</template>
