"""
Order API endpoints.
"""

from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional
from datetime import datetime
from database import get_database
from models import OrderCreate, OrderOut, OrderStatusUpdate
from auth_utils import get_current_admin

router = APIRouter(prefix="/api/orders", tags=["Orders"])


@router.get("", response_model=list[OrderOut])
async def list_orders(
    email: Optional[str] = Query(None, description="Filter orders by customer email"),
):
    """List food orders, optionally filtered by email."""
    db = get_database()
    query = {}
    if email:
        query["customerEmail"] = email

    cursor = db.orders.find(query, {"_id": 0}).sort("createdAt", -1)
    orders = await cursor.to_list(length=200)
    return orders


@router.post("", response_model=OrderOut, status_code=201)
async def create_order(order: OrderCreate):
    """Create a new food delivery or pickup/dining order."""
    db = get_database()

    # Calculate total price
    items_total = sum(item.price * item.quantity for item in order.items)
    delivery_fee = order.deliveryFee if order.type == "delivery" and order.deliveryFee else 0.0
    total_price = items_total + delivery_fee

    # Build the document
    doc = order.model_dump()
    doc["id"] = f"ord-{int(datetime.now().timestamp() * 1000)}"
    doc["status"] = "pending"
    doc["totalPrice"] = total_price
    doc["createdAt"] = datetime.now().isoformat()

    await db.orders.insert_one(doc)

    # Return created order without _id
    created = await db.orders.find_one({"id": doc["id"]}, {"_id": 0})
    return created


@router.put("/{order_id}/status", response_model=OrderOut)
async def update_order_status(
    order_id: str,
    status_update: OrderStatusUpdate,
    current_user = Depends(get_current_admin)
):
    """Update an order's status (Admin only)."""
    db = get_database()

    existing = await db.orders.find_one({"id": order_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Order not found")

    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status_update.status}}
    )

    updated = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return updated


@router.delete("/{order_id}", status_code=200)
async def cancel_order(order_id: str):
    """Cancel (delete) an order."""
    db = get_database()
    result = await db.orders.delete_one({"id": order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order cancelled successfully", "id": order_id}
