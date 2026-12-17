import { ref } from 'vue'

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

const states = ref([getInitialState()]);
const stateUpdateCallbacks = [syncStyle];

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

let primaryColor = ref(0);
function getPrimaryColor() {
    return primaryColor.value;
}

function setPrimaryColor(color) {
    primaryColor.value = color;
}

function replaceColor(color, colorCode) {
    setState((state, options) => {
	if(state.colorNames[color] === colorCode) options.cancel();
	state.colorNames[color] = colorCode;
    });
}


function runStateUpdateCallbacks() {
    for(const callback of stateUpdateCallbacks) {
	callback();
    }
}

let stateUpdateWasCancelled = false;
const updaterOptions = Object.freeze({
    cancel() {
	stateUpdateWasCancelled = true;
    }
});

function setState(updater) {
    const state = states.value[states.value.length - 1];
    const newState = copy(state);

    stateUpdateWasCancelled = false;
    updater(newState, updaterOptions);

    if(stateUpdateWasCancelled) return;

    states.value.push(newState);
    runStateUpdateCallbacks();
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
	runStateUpdateCallbacks();
    }
}

function canUndo() {
    return states.value.length > 1;
}

function getState() {
    return states.value[states.value.length - 1];
}

function getColorName(colorIndex) {
    const {colorNames} = getState();
    return colorNames[colorIndex ?? 0];
}

function getBeads() {
    return getState()["beads"];
}

function getColorsUsed() {
    return getState()["colorsUsed"];
}

function getWidth() {
    return getState()["width"];
}

function getHeight() {
    return getState()["height"];
}

function setWidth(event) {
    const newWidth = +event.target.value;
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

function setHeight(event) {
    if(event?.target === null) return;

    const height = +event.target.value;
    setState((state) => {
	state.height = height;
	state.beads.length = state.width * state.height;
    });
}

function syncStyle() {
    const {height, width} = getState();
    const style = document.body.style;
    style.setProperty('--width', "" + width);
    style.setProperty('--height', "" + height);
}

export {runStateUpdateCallbacks, getBeads, getColorName, getColorsUsed, pointerdown, pointerover, pointerleave, clear, undo, canUndo, getWidth, getHeight, setWidth, setHeight, getPrimaryColor, setPrimaryColor, replaceColor};
