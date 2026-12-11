from fastapi import APIRouter, Depends
from database import get_database
from models import AppSettings
from auth_utils import get_current_admin

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("", response_model=AppSettings)
async def get_settings():
    db = get_database()
    settings = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    if not settings:
        # Default fallback if not seeded
        return AppSettings(heroImageUrl="/assets/images/cafe_hero_banner_1780307849487.png")
    return settings

@router.put("", response_model=AppSettings)
async def update_settings(new_settings: AppSettings, current_user = Depends(get_current_admin)):
    db = get_database()
    
    settings_dict = new_settings.dict()
    settings_dict["id"] = "settings"
    
    await db.settings.update_one(
        {"id": "settings"},
        {"$set": settings_dict},
        upsert=True
    )
    
    updated_settings = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    return updated_settings
