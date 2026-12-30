import {computed, reactive} from "vue";
import {ServerError} from "./lib/api.ts";

type Task = "load" | "saveState" | "saveTitle" | "delete";

const failureMessages: Record<Task, string> = {
    load: "Couldn't load the design.",
    saveState: "Couldn't save your latest changes.",
    saveTitle: "Couldn't save the title.",
    delete: "Couldn't delete the design.",
};

const pending = reactive<Record<Task, number>>({load: 0, saveState: 0, saveTitle: 0, delete: 0});
// An error stays until the same task succeeds. For example, saving the beads doesn't hide that
// the title is unsaved.
const errors = reactive(new Map<Task, string>());

function explain(error: unknown) {
    if(!(error instanceof ServerError)) return "Something went wrong.";
    if(error.status === undefined) return "The server can't be reached. Check your internet connection.";
    if(error.status === 404) return "The server couldn't find it.";
    if(error.status >= 500) return "The server is having problems. Try again later.";
    return "The server didn't accept it.";
}

// Shows the user that a task is in progress, and whether it failed
async function track<T>(task: Task, run: () => Promise<T>, clearsError = true): Promise<T> {
    pending[task]++;
    try {
	const result = await run();
	if(clearsError) errors.delete(task);
	return result;
    } catch(error) {
	errors.set(task, `${failureMessages[task]} ${explain(error)}`);
	throw error;
    } finally {
	pending[task]--;
    }
}

const serverStatus = computed(() => {
    if(errors.size > 0) return {type: "error", message: [...errors.values()].join("\n")};
    if(pending.load > 0) return {type: "loading", message: "Loading"};
    if(pending.delete > 0) return {type: "deleting", message: "Deleting"};
    if(pending.saveState + pending.saveTitle > 0) return {type: "saving", message: "Saving"};
    return undefined;
});

export {track, serverStatus};
export type {Task};
