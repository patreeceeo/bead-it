

function groupBeads(beads, width) {
    const result = [];

    for(let i = 0; i < beads.length; i += width * 2) {
	result.push({
	    beads: beads.slice(i, i + width * 2),
	    startIndex: i
	});
    }

    return result;
}

function syncStyle(width, height) {
    const style = document.body.parentElement.style;
    style.setProperty('--width', "" + width);
    style.setProperty('--height', "" + height);
}

export {groupBeads, syncStyle};
