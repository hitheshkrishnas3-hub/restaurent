"""
Booking API endpoints.
"""

from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional
from datetime import datetime
from database import get_database
from models import BookingCreate, BookingOut
from auth_utils import get_current_admin

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("", response_model=list[BookingOut])
async def list_bookings(
    date: Optional[str] = Query(None, description="Filter by date (YYYY-MM-DD)"),
    time: Optional[str] = Query(None, description="Filter by time slot (HH:MM)"),
):
    """List bookings, optionally filtered by date and/or time."""
    db = get_database()
    query = {}
    if date:
        query["date"] = date
    if time:
        query["time"] = time

    cursor = db.bookings.find(query, {"_id": 0}).sort("createdAt", -1)
    bookings = await cursor.to_list(length=200)
    return bookings


@router.post("", response_model=BookingOut, status_code=201)
async def create_booking(booking: BookingCreate):
    """Create a new table booking. Validates that the table is not already booked for the given date+time."""
    db = get_database()

    # Check for conflict — same table, same date, same time
    existing = await db.bookings.find_one({
        "tableId": booking.tableId,
        "date": booking.date,
        "time": booking.time,
    })
    if existing:
        raise HTTPException(
            status_code=409,
            detail=f"Table {booking.tableId} is already booked for {booking.time} on {booking.date}."
        )

    # Build the document
    doc = booking.model_dump()
    doc["id"] = f"res-{int(datetime.now().timestamp() * 1000)}"
    doc["createdAt"] = datetime.now().isoformat()

    await db.bookings.insert_one(doc)

    # Return without _id
    created = await db.bookings.find_one({"id": doc["id"]}, {"_id": 0})
    return created


@router.delete("/{booking_id}", status_code=200)
async def cancel_booking(booking_id: str):
    """Cancel (delete) a booking by its ID."""
    db = get_database()
    result = await db.bookings.delete_one({"id": booking_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"message": "Booking cancelled successfully", "id": booking_id}

@router.put("/{booking_id}", response_model=BookingOut)
async def update_booking(booking_id: str, booking: BookingCreate, current_user = Depends(get_current_admin)):
    """Update a booking's details (Admin only)."""
    db = get_database()
    
    existing = await db.bookings.find_one({"id": booking_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Booking not found")
        
    # Check for conflict if table/date/time changed
    if (existing.get("tableId") != booking.tableId or 
        existing.get("date") != booking.date or 
        existing.get("time") != booking.time):
        
        conflict = await db.bookings.find_one({
            "tableId": booking.tableId,
            "date": booking.date,
            "time": booking.time,
        })
        if conflict and conflict.get("id") != booking_id:
            raise HTTPException(
                status_code=409,
                detail=f"Table {booking.tableId} is already booked for {booking.time} on {booking.date}."
            )
            
    updated_doc = booking.model_dump()
    updated_doc["id"] = booking_id
    updated_doc["createdAt"] = existing.get("createdAt") # Preserve original creation time
    
    await db.bookings.replace_one({"id": booking_id}, updated_doc)
    
    return await db.bookings.find_one({"id": booking_id}, {"_id": 0})

