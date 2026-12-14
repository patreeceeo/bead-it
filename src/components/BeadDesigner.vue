<script setup lang="ts">
import { ref } from 'vue'

const width = 10;
const height = 17;
const beads = ref(new Array(height * width).fill(0));
const MAX_COLORS = 7;
const colors_used = ref(new Array(MAX_COLORS - 1).fill(0));
const color_names = ["transparent", "blue", "green", "yellow", "orange", "red", "purple"];
let _pointerdown = false;

function pointerdown() {
    _pointerdown = true;
}

function pointerover(index) {
    if(_pointerdown) {
	clickBead(index);
    }
}

function pointerleave() {
    _pointerdown = false;
};

function clickBead(index) {
    let v = beads.value[index]
    colors_used.value[v - 1] = Math.max(0, colors_used.value[v - 1] - 1);
    v++;
    v = v % MAX_COLORS;
    beads.value[index] = v;
    colors_used.value[v - 1]++;
}

function clear() {
    for(const i in beads.value) {
	beads.value[i] = 0;
    }
}
</script>


<template>
    <section id="canvas" @pointerdown="pointerdown" @pointerleave="pointerleave" @pointerup="pointerleave">
	<div class="bead" v-for="(bead, index) in beads" type="button" :style="`background-color: ${color_names[bead]}`" @pointerover="pointerover(index)">
	</div>
    </section>
    <table>
	<tr>
	    <td v-for="(count, index) in colors_used">
		{{color_names[index + 1]}}
	    </td>
	</tr>
	<tr>
	    <td v-for="(count, index) in colors_used">
		{{count}}
	    </td>
	</tr>
    </table>
    <button @click="clear">clear</button>
</template>
