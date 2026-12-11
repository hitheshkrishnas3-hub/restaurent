"""
MongoDB connection setup using Motor async driver.
"""

import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv(Path(__file__).resolve().parent / ".env")

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "fruitrestaurant")

client: AsyncIOMotorClient = None
db = None


async def connect_to_mongo():
    """Create MongoDB connection on application startup."""
    global client, db
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DATABASE_NAME]
    print(f"[OK] Connected to MongoDB - database: {DATABASE_NAME}")


async def close_mongo_connection():
    """Close MongoDB connection on application shutdown."""
    global client
    if client:
        client.close()
        print("[INFO] MongoDB connection closed.")


def get_database():
    """Return the database instance."""
    return db
