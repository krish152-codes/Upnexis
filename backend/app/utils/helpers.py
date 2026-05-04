from bson import ObjectId
from typing import Any


def serialize(doc: Any) -> Any:
    """Recursively convert MongoDB ObjectIds to strings."""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize(d) for d in doc]
    if isinstance(doc, dict):
        out = {}
        for k, v in doc.items():
            if k == "_id":
                out["id"] = str(v)
            elif isinstance(v, ObjectId):
                out[k] = str(v)
            else:
                out[k] = serialize(v)
        return out
    return doc
