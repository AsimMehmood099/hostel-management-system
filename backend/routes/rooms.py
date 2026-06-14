# routes/rooms.py

from fastapi import APIRouter, HTTPException
from models.room import RoomCreate, RoomUpdate, RoomResponse
from database import rooms_collection, students_collection
from bson import ObjectId

router = APIRouter()

# --- Helper Function ---
def room_helper(room, occupants=0) -> dict:
    rent_per_room = room.get("rent_per_room", 6000.0)
    return {
        "id": str(room["_id"]),
        "floor_number": room["floor_number"],
        "room_number": room["room_number"],
        "max_beds": room["max_beds"],
        "current_occupants": occupants,
        # If room is empty, rent per student = full rent
        "rent_per_student": rent_per_room / occupants if occupants > 0 else rent_per_room,
        "rent_per_room": rent_per_room,
        "meter_number": room["meter_number"],
        "is_available": room["is_available"],
    }

# ===============================
# 1. GET ALL ROOMS
# ===============================
@router.get("/")
async def get_all_rooms():
    """Get all rooms with current occupancy"""
    rooms = []
    async for room in rooms_collection.find():
        # Count how many active students are in this room
        occupants = await students_collection.count_documents({
            "floor_number": room["floor_number"],
            "room_number": room["room_number"],
            "is_active": True
        })
        rooms.append(room_helper(room, occupants))
    return rooms

# ===============================
# 2. GET ROOMS BY FLOOR
# ===============================
@router.get("/floor/{floor_number}")
async def get_rooms_by_floor(floor_number: int):
    """Get all rooms on a specific floor"""
    if floor_number not in [1, 2, 3]:
        raise HTTPException(status_code=400, detail="Floor must be 1, 2, or 3")

    rooms = []
    async for room in rooms_collection.find({"floor_number": floor_number}):
        occupants = await students_collection.count_documents({
            "floor_number": floor_number,
            "room_number": room["room_number"],
            "is_active": True
        })
        rooms.append(room_helper(room, occupants))
    return {
        "floor": floor_number,
        "total_rooms": len(rooms),
        "rooms": rooms
    }

# ===============================
# 3. GET SINGLE ROOM
# ===============================
@router.get("/{room_id}")
async def get_room(room_id: str):
    """Get one room by ID"""
    room = await rooms_collection.find_one({"_id": ObjectId(room_id)})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    occupants = await students_collection.count_documents({
        "floor_number": room["floor_number"],
        "room_number": room["room_number"],
        "is_active": True
    })
    return room_helper(room, occupants)

# ===============================
# 4. ADD NEW ROOM
# ===============================
@router.post("/")
async def create_room(room: RoomCreate):
    """Add a new room"""

    # Check if room already exists on this floor
    existing = await rooms_collection.find_one({
        "floor_number": room.floor_number,
        "room_number": room.room_number
    })
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Room {room.room_number} on Floor {room.floor_number} already exists"
        )

    # Validate max beds
    if room.max_beds not in [3, 4]:
        raise HTTPException(status_code=400, detail="Max beds must be 3 or 4")

    room_dict = room.model_dump()
    result = await rooms_collection.insert_one(room_dict)
    new_room = await rooms_collection.find_one({"_id": result.inserted_id})
    return room_helper(new_room, 0)

# ===============================
# 5. UPDATE ROOM
# ===============================
@router.put("/{room_id}")
async def update_room(room_id: str, room: RoomUpdate):
    """Update room details"""
    update_data = {k: v for k, v in room.model_dump().items() if v is not None}

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await rooms_collection.update_one(
        {"_id": ObjectId(room_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")

    updated = await rooms_collection.find_one({"_id": ObjectId(room_id)})
    occupants = await students_collection.count_documents({
        "floor_number": updated["floor_number"],
        "room_number": updated["room_number"],
        "is_active": True
    })
    return room_helper(updated, occupants)

# ===============================
# 6. DELETE ROOM
# ===============================
@router.delete("/{room_id}")
async def delete_room(room_id: str):
    """Delete a room"""

    # Check if room has active students
    room = await rooms_collection.find_one({"_id": ObjectId(room_id)})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    occupants = await students_collection.count_documents({
        "floor_number": room["floor_number"],
        "room_number": room["room_number"],
        "is_active": True
    })

    if occupants > 0:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete room with active students"
        )

    await rooms_collection.delete_one({"_id": ObjectId(room_id)})
    return {"message": "Room deleted successfully"}

# ===============================
# 7. SETUP ALL ROOMS (BULK)
# ===============================
@router.post("/setup/all")
async def setup_all_rooms():
    """
    Auto-create all 33 rooms (3 floors x 11 rooms)
    Run this ONCE to initialize the hostel
    """
    created = 0
    skipped = 0

    for floor in range(1, 4):          # Floors 1, 2, 3
        for room in range(1, 12):      # Rooms 1 to 11
            existing = await rooms_collection.find_one({
                "floor_number": floor,
                "room_number": room
            })
            if existing:
                skipped += 1
                continue

            room_data = {
                "floor_number": floor,
                "room_number": room,
                "max_beds": 4,                          # Default 4 beds
                "rent_per_room": 6000.0,                # 6000 PKR per month
                "meter_number": f"MTR-F{floor}-R{room}",  # e.g. MTR-F1-R1
                "is_available": True
            }
            await rooms_collection.insert_one(room_data)
            created += 1

    return {
        "message": "Hostel rooms setup complete",
        "created": created,
        "skipped": skipped,
        "total_rooms": 33
    }