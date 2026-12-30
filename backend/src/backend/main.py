from pathlib import Path
from typing import Self

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, model_validator
from starlette.exceptions import HTTPException

from backend.db import (
    NotFoundError,
    delete_design,
    delete_design_state,
    get_design_history,
    get_design_name,
    insert_design,
    insert_design_state,
    update_design_name,
)

app = FastAPI()


@app.exception_handler(NotFoundError)
def handle_not_found(_request: Request, error: NotFoundError) -> JSONResponse:
    return JSONResponse({"detail": str(error)}, status_code=404)


@app.get("/api/health")
def get_health() -> dict[str, str]:
    return {"status": "ok"}


class Design(BaseModel):
    name: str = Field(min_length=1, max_length=200)


class DesignState(BaseModel):
    width: int = Field(ge=1, le=500)
    height: int = Field(ge=1, le=500)
    beads: list[int]
    colorNames: list[str]

    @model_validator(mode="after")
    def check_bead_count(self) -> Self:
        if len(self.beads) != self.width * self.height:
            raise ValueError("beads must contain width * height items")
        return self


@app.post("/api/design")
def create_design(new_design: Design) -> dict:
    return {"status": "ok", "data": {"designId": insert_design(new_design.name)}}


@app.get("/api/design/{design_id}")
def get_design(design_id: str) -> dict:
    return {"status": "ok", "data": {"name": get_design_name(design_id)}}


@app.patch("/api/design/{design_id}")
def rename_design(design_id: str, design: Design) -> dict[str, str]:
    update_design_name(design_id, design.name)
    return {"status": "ok"}


@app.delete("/api/design/{design_id}")
def remove_design(design_id: str) -> dict[str, str]:
    delete_design(design_id)
    return {"status": "ok"}


@app.get("/api/design/{design_id}/states")
def get_states(design_id: str) -> dict:
    return {
        "status": "ok",
        "data": [
            {
                "id": row["id"],
                "width": row["width"],
                "height": row["height"],
                "beads": row["beads"],
                "colorNames": row["color_names"],
            }
            for row in get_design_history(design_id)
        ],
    }


@app.post("/api/design/{design_id}/states")
def append_state(design_id: str, new_state: DesignState) -> dict:
    state_id = insert_design_state(
        design_id,
        width=new_state.width,
        height=new_state.height,
        beads=new_state.beads,
        color_names=new_state.colorNames,
    )
    return {"status": "ok", "data": {"stateId": state_id}}


@app.delete("/api/design/{design_id}/states/{state_id}")
def delete_state(design_id: str, state_id: int) -> dict[str, str]:
    delete_design_state(design_id, state_id)
    return {"status": "ok"}


class Frontend(StaticFiles):
    """Serves index.html for /<design_id>, which the frontend handles itself."""

    async def get_response(self, path, scope):
        try:
            return await super().get_response(path, scope)
        except HTTPException as error:
            if error.status_code != 404 or "/" in path:
                raise
            return await super().get_response("index.html", scope)


dist = Path(__file__).resolve().parents[3] / "frontend" / "dist"
if dist.exists():
    app.mount("/", Frontend(directory=dist, html=True))
