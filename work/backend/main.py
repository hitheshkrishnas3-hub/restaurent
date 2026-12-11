"""
FruitRestaurant — FastAPI Application Entry Point

Run with:
    uvicorn main:app --reload --port 8000
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import connect_to_mongo, close_mongo_connection
from routers import menu, tables, bookings, reviews, auth, settings, orders


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage MongoDB connection lifecycle."""
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(
    title="FruitRestaurant API",
    description="Backend API for the FruitRestaurant artisan cafe — menu, table reservations, and guest reviews.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow the Vite frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(menu.router)
app.include_router(tables.router)
app.include_router(bookings.router)
app.include_router(reviews.router)
app.include_router(auth.router)
app.include_router(settings.router)
app.include_router(orders.router)


@app.get("/", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "FruitRestaurant API",
        "version": "1.0.0",
    }
