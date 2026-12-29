# Developing

Run the dev server:

```
uv run fastapi dev src/backend/main.py
```

Format code:

```
uv format
```

Explore database:

```
uvx datasette app.db -p 8001
```

# Error handling

Functions return their result, or `None` if there is nothing to return. If they can't do what was asked, they raise a specific exception whose message explains why, such as `NotFoundError("Design not found")`. They don't return `False`, `None` or an error value to signal failure.

Endpoints don't catch these exceptions. An `@app.exception_handler` in `main.py` turns each type into an HTTP response. Anything unexpected becomes a 500.
