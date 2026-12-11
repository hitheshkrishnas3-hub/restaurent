"""
Menu API endpoints.
"""

from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional
from database import get_database
from models import MenuItemOut
from auth_utils import get_current_admin

router = APIRouter(prefix="/api/menu", tags=["Menu"])


@router.get("", response_model=list[MenuItemOut])
async def list_menu_items(category: Optional[str] = Query(None, description="Filter by category")):
    """List all menu items, optionally filtered by category."""
    db = get_database()
    query = {}
    if category:
        query["category"] = category

    cursor = db.menu_items.find(query, {"_id": 0})
    items = await cursor.to_list(length=100)
    return items


@router.get("/{item_id}", response_model=MenuItemOut)
async def get_menu_item(item_id: str):
    """Get a single menu item by ID."""
    db = get_database()
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item

@router.post("", response_model=MenuItemOut)
async def create_menu_item(item: MenuItemOut, current_user = Depends(get_current_admin)):
    """Create a new menu item (Admin only)."""
    db = get_database()
    
    existing = await db.menu_items.find_one({"id": item.id})
    if existing:
        raise HTTPException(status_code=400, detail="Menu item with this ID already exists")
        
    await db.menu_items.insert_one(item.dict())
    return item

@router.put("/{item_id}", response_model=MenuItemOut)
async def update_menu_item(item_id: str, item: MenuItemOut, current_user = Depends(get_current_admin)):
    """Update a menu item (Admin only)."""
    db = get_database()
    
    existing = await db.menu_items.find_one({"id": item_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    updated_data = item.dict()
    updated_data["id"] = item_id # enforce the id matches the path
    
    await db.menu_items.replace_one({"id": item_id}, updated_data)
    return updated_data

@router.delete("/{item_id}")
async def delete_menu_item(item_id: str, current_user = Depends(get_current_admin)):
    """Delete a menu item (Admin only)."""
    db = get_database()
    
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    return {"status": "success"}
