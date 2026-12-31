import { ref } from 'vue'
import {getState, setState, beginStep, endStep} from "./lib/state.ts"
import {shallowCopy} from "./lib/dataFns.ts"
import * as z from "zod/mini";

type State = ReturnType<typeof getInitialState>;

const stateSchema = z.object({
    width: z.number(),
    height: z.number(),
    beads: z.array(z.number()),
    colorNames: z.array(z.string()),
});

function isValid() {
    return z.validate(stateSchema, getState());
}


// Index 0 is transparent, the rest are the swatches. Beads refer to colors by index, so only ever append.
const defaultColorNames = [
    "transparent",
    "blue", "green", "yellow", "orange", "red", "purple",
    "black", "white", "gray", "saddlebrown", "hotpink", "turquoise",
];

// Designs saved when there were fewer swatches get the missing ones
function addMissingColors(colorNames: string[]): string[] {
    return [...colorNames, ...defaultColorNames.slice(colorNames.length)];
}

function getInitialState() {
    const width = 10;
    const height = 17;
    const beads = new Array(width * height).fill(0);
    const colorNames = [...defaultColorNames];

    return {
	width, height, beads, colorNames
    };
}

let pointerIsDown = false;
let pointerDownX = 0;
let pointerDownY = 0;
// Everything from pressing the pointer to releasing it, or leaving the canvas, is one stroke: a single undo step
function pointerdown(index) {
    pointerIsDown = true;
    beginStep();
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
    endStep();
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
	const {beads} = state;
	const previousColor = beads[index] ?? 0;
	const newColor = primaryColor.value;
	if(newColor === previousColor) {
	    options.cancel();
	    return;
	}
	beads[index] = newColor;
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

// How many beads there are of each color, leaving out transparent (color 0)
function getColorsUsed(): number[] {
    const {beads, colorNames} = getState();
    const counts = new Array(colorNames.length).fill(0);
    for(const color of beads) {
	counts[color]++;
    }
    return counts.slice(1);
}

function getWidth(): number {
    return getState()["width"];
}

function getHeight(): number {
    return getState()["height"];
}

// The backend rejects anything larger
const maxSize = 500;
const maxTitleLength = 200;

// Resizes in a single step, so that one undo reverts both dimensions
function setSize(width: number, height: number) {
    setState((state, options) => {
	if(width === state.width && height === state.height) {
	    options.cancel();
	    return;
	}
	const {beads: previousBeads, width: previousWidth, height: previousHeight} = state;
	state.width = width;
	state.height = height;
	state.beads = new Array(width * height).fill(0);
	for(let y = 0; y < Math.min(height, previousHeight); y++) {
	    for(let x = 0; x < Math.min(width, previousWidth); x++) {
		state.beads[x + (y * width)] = previousBeads[x + (y * previousWidth)];
	    }
	}
    });
}

// The title belongs to the design as a whole, so it isn't part of the undo history
const title = ref("");
function getTitle() {
    return title.value;
}

function setTitle(newTitle: string) {
    title.value = newTitle;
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


export {getInitialState, addMissingColors, getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointermove, pointerleave, clear, getWidth, getHeight, setSize, maxSize, getTitle, setTitle, maxTitleLength, getPrimaryColor, setPrimaryColor, replaceColor, inDesignMode, toggleDesignMode, restorePrimaryColor, isValid, getActiveTool, setActiveTool};
