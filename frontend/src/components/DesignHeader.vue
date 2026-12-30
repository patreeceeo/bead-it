<script lang="ts" setup>
    import {reactive, ref} from "vue";
    import Button from "./Button.vue";
    import DeleteDesignDialog from "./DeleteDesignDialog.vue";
    import {getTitle, setTitle, getWidth, getHeight, setSize, maxSize, maxTitleLength} from "../state.ts";
    import {getKnownDesigns} from "../knownDesigns.ts";
    import {getDesignId, openDesign} from "../persistence.ts";
    import {Pencil, Save, Trash, X} from "@lucide/vue";

    const deleteDialog = ref();
    const editing = ref(false);
    const draft = reactive({title: "", width: 0, height: 0});

    function edit() {
	Object.assign(draft, {title: getTitle(), width: getWidth(), height: getHeight()});
	editing.value = true;
    }

    // The browser only submits the form once its fields are valid
    function save() {
	setTitle(draft.title.trim());
	setSize(draft.width, draft.height);
	editing.value = false;
    }

    const designId = getDesignId();
    // Opening "/" creates a design
    const newDesign = "";
    function switchDesign(event: Event) {
	const select = event.target as HTMLSelectElement;
	openDesign(select.value);
	// This design stays selected until the other one loads, and if the user comes back to this page
	select.value = designId;
    }
</script>

<style scoped>
.header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
}

.title {
    font-weight: bold;
    font-size: inherit;
    max-width: 100%;
}
</style>

<template>
    <form v-if="editing" class="header" @submit.prevent="save">
	<label>title: <input type="text" v-model="draft.title" required pattern=".*\S.*" title="Enter a title" :maxlength="maxTitleLength"/></label>
	<label>width: <input type="number" v-model.number="draft.width" required min="1" :max="maxSize"/></label>
	<label>height: <input type="number" v-model.number="draft.height" required min="1" :max="maxSize"/></label>
	<Button type="submit" label="save"><Save size="1rem"/></Button>
	<Button type="button" @click="editing = false" label="cancel"><X size="1rem"/></Button>
    </form>
    <div v-else class="header">
	<select class="title" aria-label="design" autocomplete="off" :value="designId" @change="switchDesign">
	    <option v-for="design in getKnownDesigns()" :key="design.id" :value="design.id">{{design.name}}</option>
	    <hr/>
	    <option :value="newDesign">New design</option>
	</select>
	<span>{{getWidth()}} &times; {{getHeight()}}</span>
	<Button @click="edit" label="edit"><Pencil size="1rem"/></Button>
	<Button class="danger" @click="deleteDialog.showModal()" label="delete"><Trash size="1rem"/></Button>
	<DeleteDesignDialog ref="deleteDialog"/>
    </div>
</template>
