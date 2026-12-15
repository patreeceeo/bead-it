import { ref } from 'vue'

function getInitialState() {
    const width = 10;
    const height = 17;
    const beads = new Array(height * width).fill(0);
    const colorNames = ["transparent", "blue", "green", "yellow", "orange", "red", "purple"];
    const colorsUsed = new Array(colorNames.length - 1).fill(0);

    return {
	width, height, beads, colorNames, colorsUsed
    };
}

const states = ref([getInitialState()]);

let pointerIsDown = false;

function pointerdown() {
    pointerIsDown = true;
}

function pointerover(index) {
    if(pointerIsDown) {
	clickBead(index);
    }
}

function pointerleave() {
    pointerIsDown = false;
};


function setState(updater) {
    const state = states.value[states.value.length - 1];
    const newState = copy(state);
    updater(newState);
    states.value.push(newState);
}

function shallowCopy(state) {
    if(Array.isArray(state)) {
	return [...state];
    }
    return {...state};
}

function copy(state) {
    const newState = shallowCopy(state);
    for(const key in state) {
	const value = state[key];
	if(typeof value === "object") {
	    newState[key] = copy(value);
	}
    }
    return newState;
}

function clickBead(index) {
    setState((state) => {
	const {beads, colorsUsed} = state;
	let color = beads[index];
	colorsUsed[color - 1] = Math.max(0, colorsUsed[color - 1] - 1);

	color++;
	color = color % colorsUsed.length;
	beads[index] = color;
	colorsUsed[color - 1]++;
    });
}

function clear() {
    setState((state) => {
	const {beads} = state;
	for(const i in beads) {
	    beads[i] = 0;
	}
    })
}

function undo() {
    if(canUndo()) {
	states.value.pop();
    }
}

function canUndo() {
    return states.value.length > 1;
}

function getState() {
    return states.value[states.value.length - 1];
}

function getColorName(colorIndex) {
    const {colorNames, beads} = getState();
    return colorNames[colorIndex];
}

function getBeads() {
    return getState()["beads"];
}

function getColorsUsed() {
    return getState()["colorsUsed"];
}

export default {
    setup() {
	return {getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, clear, undo, canUndo};
    }
}
