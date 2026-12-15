<script lang="ts">
    export { default } from "./BeadDesigner.ts";
</script>


<template>
    <section id="canvas" @pointerdown="pointerdown" @pointerleave="pointerleave" @pointerup="pointerleave">
	<div class="bead" v-for="(bead, index) in getBeads()" type="button"
	    :style="`background-color: ${getColorName(bead)}`" @pointerover="pointerover(index)">
	</div>
    </section>
    <table>
	<tr>
	    <td v-for="(count, index) in getColorsUsed()">
		{{getColorName(index + 1)}}
	    </td>
	</tr>
	<tr>
	    <td v-for="(count, index) in getColorsUsed()">
		{{count}}
	    </td>
	</tr>
    </table>
    <button @click="clear">clear</button>
    <button @click="undo" :disabled="!canUndo()">undo</button>
</template>
