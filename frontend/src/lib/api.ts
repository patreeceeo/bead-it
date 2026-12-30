class ServerError extends Error {
    // Undefined if there was no response
    status?: number;

    constructor(message: string, status?: number, options?: ErrorOptions) {
	super(message, options);
	this.status = status;
    }
}

async function fetchJSON(url: string, method = "GET", data?: unknown) {
    const response = await fetch(url, {
	method,
	headers: data === undefined ? {} : {"Content-Type": "application/json"},
	body: data === undefined ? undefined : JSON.stringify(data),
    }).catch((cause) => {
	throw new ServerError(`${method} ${url} failed: no response`, undefined, {cause});
    });

    if(!response.ok) {
	throw new ServerError(`${method} ${url} failed: ${response.status} ${await response.text()}`, response.status);
    }

    return response.json();
}

async function createDesign(name: string): Promise<string> {
    const {data} = await fetchJSON("/api/design", "POST", {name});
    return data.designId;
}

async function getDesign(designId: string): Promise<{name: string}> {
    const {data} = await fetchJSON(`/api/design/${designId}`);
    return data;
}

async function renameDesign(designId: string, name: string): Promise<void> {
    await fetchJSON(`/api/design/${designId}`, "PATCH", {name});
}

async function deleteDesign(designId: string): Promise<void> {
    await fetchJSON(`/api/design/${designId}`, "DELETE");
}

async function getStates(designId: string): Promise<any[]> {
    const {data} = await fetchJSON(`/api/design/${designId}/states`);
    return data;
}

async function saveState(designId: string, state): Promise<number> {
    const {data} = await fetchJSON(`/api/design/${designId}/states`, "POST", state);
    return data.stateId;
}

async function deleteState(designId: string, stateId: number): Promise<void> {
    await fetchJSON(`/api/design/${designId}/states/${stateId}`, "DELETE");
}

export {ServerError, createDesign, getDesign, renameDesign, deleteDesign, getStates, saveState, deleteState};
