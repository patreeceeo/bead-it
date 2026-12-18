
function getNumberFromEventTarget(event?: Event, fallback = 0) {
    if(!event || !event?.target) return fallback;

    // Value will always be a string, even for number inputs
    if(!("value" in event.target) || typeof event.target.value !== "string") return fallback;

    return +event.target.value;
}

export {getNumberFromEventTarget};
