import { ref } from 'vue'
import { copy, shallowCopy } from "./dataFns.ts";

type StateChange = "push" | "undo";
const stateUpdateCallbacks = [] as ((change: StateChange)=>void)[];
const states = ref([] as any[]);
let stateUpdateWasCancelled = false;

function initialize(initialState) {
    states.value.push(initialState);
}

function addStateUpdateCallback(callback: (change: StateChange)=>void) {
    stateUpdateCallbacks.push(callback);
}

function runStateUpdateCallbacks(change: StateChange) {
    for(const callback of stateUpdateCallbacks) {
	callback(change);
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
    runStateUpdateCallbacks("push");
}


function undo() {
    if(canUndo()) {
	states.value.pop();
	runStateUpdateCallbacks("undo");
    }
}

function canUndo() {
    return states.value.length > 1;
}

function replace(value) {
    states.value = value;
}

export {initialize, getState, setState, addStateUpdateCallback, undo, canUndo, shallowCopy, replace};
