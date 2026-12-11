"""
Table spots API endpoints.
"""

from fastapi import APIRouter
from database import get_database
from models import TableSpotOut

router = APIRouter(prefix="/api/tables", tags=["Tables"])


@router.get("", response_model=list[TableSpotOut])
async def list_tables():
    """List all table spots."""
    db = get_database()
    cursor = db.table_spots.find({}, {"_id": 0})
    tables = await cursor.to_list(length=50)
    return tables
