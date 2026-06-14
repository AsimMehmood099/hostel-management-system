# models/room.py

from pydantic import BaseModel
from typing import Optional

class RoomCreate(BaseModel):
    """Used when ADDING a new room"""
    floor_number: int
    room_number: int
    max_beds: int
    rent_per_room: float = 6000.0
    meter_number: str
    is_available: bool = True

class RoomUpdate(BaseModel):
    """Used when UPDATING a room"""
    max_beds: Optional[int] = None
    rent_per_room: Optional[float] = None
    is_available: Optional[bool] = None

class RoomResponse(BaseModel):
    """Used when RETURNING room data"""
    id: str
    floor_number: int
    room_number: int
    max_beds: int
    current_occupants: int
    rent_per_room: float
    rent_per_student: float
    meter_number: str
    is_available: bool