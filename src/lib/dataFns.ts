
function shallowCopy(state) {
    if(Array.isArray(state)) {
	return [...state];
    }
    return {...state};
}

function copy(state) {
    const newState = shallowCopy(state);
    for(const key in state) {
	const value = state[key];
	if(typeof value === "object") {
	    newState[key] = copy(value);
	}
    }
    return newState;
}

export {copy, shallowCopy}
