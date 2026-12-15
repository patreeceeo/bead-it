<script lang="ts">
    export { default } from "./BeadDesigner.ts";
</script>


<template>
    <div>
	<label>width: <input type="number" @change="setWidth" :value="getWidth()" min="0"/></label>
    <div>
    </div>
	<label>height: <input type="number" @change="setHeight" :value="getHeight()" min="0"/></label>
    </div>
    <button @click="clear">clear</button>
    <button @click="undo" :disabled="!canUndo()">undo</button>
    <section id="canvas" @pointerdown="pointerdown" @pointerleave="pointerleave" @pointerup="pointerleave">
	<div class="bead" v-for="(bead, index) in getBeads()"
	    :style="`background-color: ${getColorName(bead)}`" @pointerover="pointerover(index)">
	</div>
    </section>
    <table>
	<tr>
	    <td v-for="(count, index) in getColorsUsed()">
		<div class="bead" :style="`background-color: ${getColorName(index + 1)}`" @pointerover="pointerover(index)">
		</div>
	    </td>
	</tr>
	<tr>
	    <td v-for="(count, index) in getColorsUsed()">
		{{count}}
	    </td>
	</tr>
    </table>
</template>
