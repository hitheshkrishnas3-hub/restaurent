"""
Reviews API endpoints.
"""

from fastapi import APIRouter
from datetime import datetime
from database import get_database
from models import ReviewCreate, ReviewOut

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])


@router.get("", response_model=list[ReviewOut])
async def list_reviews():
    """List all reviews, newest first."""
    db = get_database()
    cursor = db.reviews.find({}, {"_id": 0}).sort("_id", -1)
    reviews = await cursor.to_list(length=100)
    return reviews


@router.post("", response_model=ReviewOut, status_code=201)
async def create_review(review: ReviewCreate):
    """Submit a new guest review."""
    db = get_database()

    doc = review.model_dump()
    doc["id"] = f"r-{int(datetime.now().timestamp() * 1000)}"

    await db.reviews.insert_one(doc)

    created = await db.reviews.find_one({"id": doc["id"]}, {"_id": 0})
    return created
