async function fetchJSON(url: string, method = "GET", data?: unknown) {
    const response = await fetch(url, {
	method,
	headers: data === undefined ? {} : {"Content-Type": "application/json"},
	body: data === undefined ? undefined : JSON.stringify(data),
    });

    if(!response.ok) {
	throw new Error(`${method} ${url} failed: ${response.status} ${await response.text()}`);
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

export {createDesign, getDesign, renameDesign, getStates, saveState, deleteState};
