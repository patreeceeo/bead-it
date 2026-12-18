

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

export {groupBeads};
