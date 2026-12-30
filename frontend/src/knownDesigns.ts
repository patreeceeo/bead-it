import {ref} from "vue";

type KnownDesign = {id: string, name: string};

// There are no accounts, and anyone who knows a design's id can edit it. So the server doesn't
// list designs. Instead, each browser remembers the ones it has opened.
const storageKey = "knownDesigns";
const knownDesigns = ref<KnownDesign[]>([]);

function getKnownDesigns() {
    return knownDesigns.value;
}

function refresh() {
    try {
	knownDesigns.value = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    } catch(error) {
	// The browser may be set to block storage. Designs are still editable without it.
	console.error("Failed to read known designs:", error);
    }
}

function rememberDesign(id: string, name: string) {
    // Another tab may have changed the list
    refresh();
    const known = knownDesigns.value.find((design) => design.id === id);
    if(known) {
	known.name = name;
    } else {
	knownDesigns.value.push({id, name});
    }

    try {
	localStorage.setItem(storageKey, JSON.stringify(knownDesigns.value));
    } catch(error) {
	console.error("Failed to remember design:", error);
    }
}

addEventListener("storage", refresh);
// Going back can restore this page as it was, without loading it again
addEventListener("pageshow", (event) => {
    if(event.persisted) refresh();
});

export {getKnownDesigns, rememberDesign};
