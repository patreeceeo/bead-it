import {watch} from "vue";
import {createDesign, getDesign, renameDesign, getStates, saveState, deleteState} from "./lib/api.ts";
import {addStateUpdateCallback, getState, initialize, replace} from "./lib/state.ts";
import {rememberDesign} from "./knownDesigns.ts";
import {track, type Task} from "./serverStatus.ts";
import {getInitialState, getTitle, isValid, setTitle} from "./state.ts";

// Backend ids of the states in the undo history, in the same order. A state that failed to save is null.
const stateIds = [] as (number | null)[];

// Requests run one at a time, so that states are stored in the order they were made
// and an undo can't overtake the save it reverts.
let queue: Promise<void> = Promise.resolve();
function enqueue(request: () => Promise<void>) {
    queue = queue.then(request).catch((error) => console.error("Failed to sync design:", error));
}

// Count a save as pending from the moment it's queued, not just while its request runs
function enqueueSave(task: Task, request: () => Promise<void>, clearsError = true) {
    track(task, () => {
	const result = queue.then(request);
	enqueue(() => result);
	return result;
    }, clearsError).catch(() => {}); // Logged by enqueue
}

function pushState(designId: string) {
    const state = getState();
    enqueueSave("saveState", async () => {
	const index = stateIds.push(null) - 1;
	stateIds[index] = await saveState(designId, state);
    });
}

function popState(designId: string) {
    enqueueSave("saveState", async () => {
	const id = stateIds.pop();
	if(id != null) await deleteState(designId, id);
    }, false); // Earlier changes may still be unsaved. Only pushing stores the whole current state.
}

function getDesignId() {
    return location.pathname.split("/")[1];
}

// Loads another design in place of this one, once all changes to this one are saved
function openDesign(designId: string) {
    enqueue(async () => location.assign(`/${designId}`));
}

async function load() {
    const designId = getDesignId();
    if(!designId) {
	// replace() keeps "/" out of the browser history, where going back would create another design
	location.replace(`/${await createDesign("Untitled")}`);
	// The script keeps running until the browser has navigated, so wait here
	await new Promise(() => {});
    }

    const [design, savedStates] = await Promise.all([getDesign(designId), getStates(designId)]);
    setTitle(design.name);
    rememberDesign(designId, design.name);
    watch(getTitle, (title) => {
	rememberDesign(designId, title);
	enqueueSave("saveTitle", () => renameDesign(designId, title));
    });

    if(savedStates.length > 0) {
	replace(savedStates.map(({id, ...state}) => {
	    stateIds.push(id);
	    return state;
	}));
    } else {
	initialize(getInitialState());
	pushState(designId);
    }

    addStateUpdateCallback((change) => {
	if(import.meta.env.DEV && !isValid()) {
	    console.error("Invalid state:", JSON.stringify(getState(), null, 4));
	}
	if(change === "undo") {
	    popState(designId);
	} else {
	    pushState(designId);
	}
    });
}

// Load only once, even if the component is set up again by hot reloading
let loading: Promise<void> | undefined;
function loadDesign() {
    return loading ??= track("load", load);
}

export {loadDesign, getDesignId, openDesign};
