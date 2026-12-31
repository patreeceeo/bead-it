import { ref } from 'vue'
import { copy, shallowCopy } from "./dataFns.ts";

type StateChange = "push" | "undo";
const stateUpdateCallbacks = [] as ((change: StateChange)=>void)[];
const states = ref([] as any[]);
let stateUpdateWasCancelled = false;

// While a step is open, all updates are combined into a single entry in the undo history
let stepIsOpen = false;
let stepHasChanges = false;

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

    if(stepHasChanges) {
	states.value[states.value.length - 1] = newState;
    } else {
	states.value.push(newState);
    }

    if(stepIsOpen) {
	stepHasChanges = true;
    } else {
	runStateUpdateCallbacks("push");
    }
}

function beginStep() {
    stepIsOpen = true;
}

// Callbacks run here, once for the whole step, and only if it changed anything
function endStep() {
    const hadChanges = stepHasChanges;
    stepIsOpen = false;
    stepHasChanges = false;
    if(hadChanges) runStateUpdateCallbacks("push");
}

function undo() {
    endStep();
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

export {initialize, getState, setState, beginStep, endStep, addStateUpdateCallback, undo, canUndo, shallowCopy, replace};
