<script lang="ts">
    export { default } from "./BeadDesigner.ts";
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
