<script lang="ts" setup>
    import {ref} from "vue";
    import Button from "./Button.vue";
    import {getTitle} from "../state.ts";
    import {deleteCurrentDesign} from "../persistence.ts";
    import {Trash, X} from "@lucide/vue";
    const dialog = ref();
    const deleting = ref(false);

    // The dialog stays open until the design is gone, so that it can't be edited in the meantime
    async function confirmDelete() {
	deleting.value = true;
	try {
	    await deleteCurrentDesign();
	} catch {
	    // ServerStatus shows what went wrong
	    dialog.value.close();
	} finally {
	    deleting.value = false;
	}
    }

    defineExpose({
	showModal() {
	    dialog.value.showModal();
	}
    })
</script>

<style scoped>
dialog {
    max-width: min(24rem, calc(100vw - 2rem));
    box-sizing: border-box;
}

p {
    margin-top: 0;
    overflow-wrap: anywhere;
}

.buttons {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
}
</style>

<template>
    <dialog ref="dialog" aria-labelledby="delete-question" @cancel="deleting && $event.preventDefault()">
	<p id="delete-question">Delete &ldquo;{{getTitle()}}&rdquo;? This can't be undone.</p>
	<div class="buttons">
	    <Button @click="dialog.close()" :disabled="deleting" label="cancel"><X size="1rem"/></Button>
	    <Button class="danger" @click="confirmDelete" :disabled="deleting" label="delete"><Trash size="1rem"/></Button>
	</div>
    </dialog>
</template>
