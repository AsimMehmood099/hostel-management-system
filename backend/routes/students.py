# routes/students.py

from fastapi import APIRouter, HTTPException
from models.student import StudentCreate, StudentUpdate, StudentResponse
from database import students_collection, rooms_collection
from bson import ObjectId
from datetime import date

# APIRouter is like a mini FastAPI app for just student routes
router = APIRouter()

# --- Helper Function ---
# MongoDB stores ID as ObjectId, but we need it as string
def student_helper(student) -> dict:
    return {
        "id": str(student["_id"]),
        "full_name": student["full_name"],
        "cnic": student["cnic"],
        "phone": student["phone"],
        "emergency_contact": student["emergency_contact"],
        "floor_number": student["floor_number"],
        "room_number": student["room_number"],
        "bed_number": student["bed_number"],
        "joining_date": student["joining_date"],
        "security_deposit": student["security_deposit"],
        "is_active": student["is_active"],
    }

# ===============================
# 1. GET ALL STUDENTS
# ===============================
@router.get("/", response_model=list[StudentResponse])
async def get_all_students():
    """Get list of all students"""
    students = []
    # Find all documents in students collection
    async for student in students_collection.find():
        students.append(student_helper(student))
    return students

# ===============================
# 2. GET SINGLE STUDENT BY ID
# ===============================
@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(student_id: str):
    """Get one student by their ID"""
    # Find student with matching ID
    student = await students_collection.find_one({"_id": ObjectId(student_id)})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student_helper(student)

# ===============================
# 3. ADD NEW STUDENT
# ===============================
@router.post("/", response_model=StudentResponse)
async def create_student(student: StudentCreate):
    """Add a new student"""

    # Check if CNIC already exists
    existing = await students_collection.find_one({"cnic": student.cnic})
    if existing:
        raise HTTPException(status_code=400, detail="Student with this CNIC already exists")

    # Check if bed is already taken
    bed_taken = await students_collection.find_one({
        "floor_number": student.floor_number,
        "room_number": student.room_number,
        "bed_number": student.bed_number,
        "is_active": True
    })
    if bed_taken:
        raise HTTPException(status_code=400, detail="This bed is already occupied")

    # Convert pydantic model to dictionary
    student_dict = student.model_dump()

    # Convert date to string for MongoDB
    student_dict["joining_date"] = str(student_dict["joining_date"])

    # Insert into MongoDB
    result = await students_collection.insert_one(student_dict)

    # Fetch the newly created student and return it
    new_student = await students_collection.find_one({"_id": result.inserted_id})
    return student_helper(new_student)

# ===============================
# 4. UPDATE STUDENT
# ===============================
@router.put("/{student_id}", response_model=StudentResponse)
async def update_student(student_id: str, student: StudentUpdate):
    """Update an existing student"""

    # Only update fields that were actually sent
    update_data = {k: v for k, v in student.model_dump().items() if v is not None}

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    # Update in MongoDB
    result = await students_collection.update_one(
        {"_id": ObjectId(student_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")

    # Return updated student
    updated = await students_collection.find_one({"_id": ObjectId(student_id)})
    return student_helper(updated)

# ===============================
# 5. DELETE STUDENT
# ===============================
@router.delete("/{student_id}")
async def delete_student(student_id: str):
    """Delete a student"""
    result = await students_collection.delete_one({"_id": ObjectId(student_id)})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")

    return {"message": "Student deleted successfully"}

# ===============================
# 6. GET STUDENTS BY ROOM
# ===============================
@router.get("/room/{floor_number}/{room_number}")
async def get_students_by_room(floor_number: int, room_number: int):
    """Get all students in a specific room"""
    students = []
    async for student in students_collection.find({
        "floor_number": floor_number,
        "room_number": room_number,
        "is_active": True
    }):
        students.append(student_helper(student))

    return {
        "floor": floor_number,
        "room": room_number,
        "total_occupants": len(students),
        "students": students
    }