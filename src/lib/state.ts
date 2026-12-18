import { ref } from 'vue'

const stateUpdateCallbacks = [];
const states = ref([]);
let stateUpdateWasCancelled = false;

function initialize(initialState) {
    states.value.push(initialState);
}

function addStateUpdateCallback(callback) {
    stateUpdateCallbacks.push(callback);
}

function runStateUpdateCallbacks() {
    for(const callback of stateUpdateCallbacks) {
	callback();
    }
}

const updaterOptions = Object.freeze({
    cancel() {
	stateUpdateWasCancelled = true;
    }
});

function getState() {
    return states.value[states.value.length - 1];
}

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

function undo() {
    if(canUndo()) {
	states.value.pop();
	runStateUpdateCallbacks();
    }
}

function canUndo() {
    return states.value.length > 1;
}

export {initialize, getState, setState, addStateUpdateCallback, runStateUpdateCallbacks, undo, canUndo, shallowCopy};
