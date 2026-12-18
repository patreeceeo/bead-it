<script lang="ts" setup>
    import {ref} from "vue";
    import "color-elements/color-picker";
    import {replaceColor, getPrimaryColor, getColorName} from "../state.ts";
    const colorPickerDialog = ref();
    const colorPicker = ref();

    function confirmPickedColor() {
	colorPickerDialog.value.close();
	replaceColor(getPrimaryColor(), colorPicker.value.color.toString({format: "hex"}));
    }

    defineExpose({
	showModal() {
	    colorPickerDialog.value.showModal();
	}
    })
</script>

<template>
    <dialog ref="colorPickerDialog">
	<color-picker ref="colorPicker" v-if="getPrimaryColor() > 0" :color="getColorName(getPrimaryColor())"></color-picker>
	<button @click="confirmPickedColor()">okie</button>
    </dialog>
</template>
