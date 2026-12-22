import { ref } from 'vue'
import {getState, setState} from "./lib/state.ts"
import {shallowCopy} from "./lib/dataFns.ts"
import * as z from "zod/mini";

type State = ReturnType<typeof getInitialState>;

const stateSchema = z.object({
    width: z.number(),
    height: z.number(),
    beads: z.array(z.number()),
    colorNames: z.array(z.string()),
    colorsUsed: z.array(z.number()),
});

function isValid() {
    return z.validate(stateSchema, getState());
}


function getInitialState() {
    const width = 10;
    const height = 17;
    const beads = new Array(width * height).fill(0);
    const colorNames = ["transparent", "blue", "green", "yellow", "orange", "red", "purple"];
    const colorsUsed = new Array(colorNames.length - 1).fill(0);

    return {
	width, height, beads, colorNames, colorsUsed
    };
}


let pointerIsDown = false;
let pointerDownX = 0;
let pointerDownY = 0;
function pointerdown(index) {
    pointerIsDown = true;
    if(designMode.value && !shifting.value) {
	setBead(index);
    }
}

let lastShift = performance.now();
function pointermove(event) {
    if(performance.now() - lastShift < 400) return;
    if(pointerIsDown) {
	if(designMode.value && shifting.value) {
	    const beadEl = document.querySelector("#reference-bead");
	    const beadPx = beadEl!.clientWidth;
	    const dx = event.screenX - pointerDownX, dy = event.screenY - pointerDownY;
	    const dxb = Math.round(dx / beadPx), dyb = Math.round(dy / beadPx);
	    if(dxb !== 0 || dyb !== 0) {
		shiftBeads(dxb, dyb);
		pointerDownX = event.screenX;
		pointerDownY = event.screenY;
		lastShift = performance.now();
	    }
	}
    } else {
	pointerDownX = event.screenX;
	pointerDownY = event.screenY;
    }
}

function pointerover(index) {
    if(pointerIsDown && designMode.value && !shifting.value) {
	setBead(index);
    }
}

function pointerleave() {
    pointerIsDown = false;
};

let primaryColor = ref(1);
function getPrimaryColor() {
    return primaryColor.value;
}

let lastActualColor = 1;
function setPrimaryColor(color) {
    primaryColor.value = color;
    if(color > 0) {
	lastActualColor = color;
    }
}

function restorePrimaryColor() {
    primaryColor.value = lastActualColor;
}

const designMode = ref(true);
function inDesignMode() {
    return designMode.value
}

function toggleDesignMode() {
    designMode.value = !designMode.value;
}

function replaceColor(color, colorCode) {
    setState((state, options) => {
	if(state.colorNames[color] === colorCode) options.cancel();
	state.colorNames[color] = colorCode;
    });
}

function setBead(index) {
    setState((state, options) => {
	const {beads, colorsUsed} = state;
const previousColor = beads[index] ?? 0;
	const newColor = primaryColor.value;
	if(newColor === previousColor) {
	    options.cancel();
	    return;
	}
	if(previousColor > 0) {
	    colorsUsed[previousColor - 1] = Math.max(0, colorsUsed[previousColor - 1] - 1);
	}

	beads[index] = newColor;
	colorsUsed[newColor - 1]++;
    });
}

function shiftBeads(dx, dy) {
    setState((state) => {
	const {beads} = state;
	const previousBeads = shallowCopy(beads);
	for(let y = 0; y < state.height; y++) {
	    for(let x = 0; x < state.width; x++) {
		const colorCode = isInBounds(x - dx, y - dy) ? previousBeads[x - dx + ((y - dy) * state.width)] : 0;
		beads[x + (y * state.width)] = colorCode;
	    }
	}
    })
}

function isInBounds(x, y) {
    const state = getState();
    return x >= 0 && x < state.width && y >= 0 && y < state.height;
}

function clear() {
    setState((state) => {
	const {beads} = state;
	for(const i in beads) {
	    beads[i] = 0;
	}
    })
}


function getColorName(colorIndex) {
    const {colorNames} = getState();
    const result = colorNames[colorIndex ?? 0];
    return result;
}

function getBeads(): State["beads"] {
    return getState()["beads"];
}

function getColorsUsed(): State["colorsUsed"] {
    return getState()["colorsUsed"];
}

function getWidth(): number {
    return getState()["width"];
}

function getHeight(): number {
    return getState()["height"];
}

function setWidth(newWidth: number) {
    setState((state) => {
	const {beads} = state;
	const previousBeads = shallowCopy(beads);
	const previousWidth = state.width;
	state.width = newWidth;
	state.beads.length = state.height * newWidth;
	for(let y = 0; y < state.height; y++) {
	    for(let x = 0; x < newWidth; x++) {
		const colorCode = previousBeads[x + (y * previousWidth)];
		beads[x + (y * state.width)] = colorCode;
	    }
	}
    });
}

function setHeight(height: number) {
    setState((state) => {
	state.height = height;
	state.beads.length = state.width * state.height;
    });
}

const shifting = ref(false);
function getActiveTool() {
    if(shifting.value) {
	return "shift";
    }
    return primaryColor.value === 0 ? "erase" : "paint";
}

function setActiveTool(tool) {
    shifting.value = false;
    switch(tool) {
	case 'shift':
	    shifting.value = true;
	    break;
	case 'paint':
	    restorePrimaryColor();
	    break;
	case 'erase':
	    setPrimaryColor(0);
	    break;
    }
}


export {getInitialState, getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointermove, pointerleave, clear, getWidth, getHeight, setWidth, setHeight, getPrimaryColor, setPrimaryColor, replaceColor, inDesignMode, toggleDesignMode, restorePrimaryColor, isValid, getActiveTool, setActiveTool};
