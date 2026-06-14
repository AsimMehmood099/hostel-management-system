# routes/bills.py

from fastapi import APIRouter, HTTPException
from models.bill import BillCreate, BillUpdate, BillResponse
from database import bills_collection, rooms_collection, students_collection
from bson import ObjectId
from datetime import date

router = APIRouter()

# --- Helper Function ---
def bill_helper(bill) -> dict:
    units = bill["current_reading"] - bill["previous_reading"]
    total = units * bill["rate_per_unit"]
    per_student = bill.get("per_student_bill", total)
    return {
        "id": str(bill["_id"]),
        "room_id": bill["room_id"],
        "month": bill["month"],
        "previous_reading": bill["previous_reading"],
        "current_reading": bill["current_reading"],
        "units_consumed": units,
        "rate_per_unit": bill["rate_per_unit"],
        "total_bill": total,
        "per_student_bill": per_student,
        "bill_date": bill["bill_date"],
    }

# ===============================
# 1. GET ALL BILLS
# ===============================
@router.get("/")
async def get_all_bills():
    """Get all electricity bills"""
    bills = []
    async for bill in bills_collection.find():
        bills.append(bill_helper(bill))
    return bills

# ===============================
# 2. GET BILLS BY ROOM
# ===============================
@router.get("/room/{room_id}")
async def get_bills_by_room(room_id: str):
    """Get all bills for a specific room"""
    bills = []
    async for bill in bills_collection.find({"room_id": room_id}):
        bills.append(bill_helper(bill))
    return {
        "room_id": room_id,
        "total_bills": len(bills),
        "bills": bills
    }

# ===============================
# 3. GET BILLS BY MONTH
# ===============================
@router.get("/month/{month}")
async def get_bills_by_month(month: str):
    """Get all bills for a specific month"""
    bills = []
    total_amount = 0
    async for bill in bills_collection.find({"month": month}):
        b = bill_helper(bill)
        bills.append(b)
        total_amount += b["total_bill"]
    return {
        "month": month,
        "total_rooms_billed": len(bills),
        "total_electricity_cost": total_amount,
        "bills": bills
    }

# ===============================
# 4. CREATE ELECTRICITY BILL
# ===============================
@router.post("/")
async def create_bill(bill: BillCreate):
    """
    Create electricity bill for a room.
    Auto calculates:
    - Units consumed = current - previous reading
    - Total bill = units x rate per unit
    - Per student bill = total / number of occupants
    """

    # Validate readings
    if bill.current_reading <= bill.previous_reading:
        raise HTTPException(
            status_code=400,
            detail="Current reading must be greater than previous reading"
        )

    # Check duplicate bill for same room and month
    existing = await bills_collection.find_one({
        "room_id": bill.room_id,
        "month": bill.month
    })
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Bill for room {bill.room_id} already exists for {bill.month}"
        )

    # Count active students in this room to split the bill
    # room_id format is "F1-R1" so we extract floor and room number
    try:
        parts = bill.room_id.split("-")
        floor_number = int(parts[0].replace("F", ""))
        room_number = int(parts[1].replace("R", ""))
    except:
        raise HTTPException(
            status_code=400,
            detail="Invalid room_id format. Use format like F1-R1"
        )

    # Count occupants
    occupants = await students_collection.count_documents({
        "floor_number": floor_number,
        "room_number": room_number,
        "is_active": True
    })

    # Calculate bill amounts
    units_consumed = bill.current_reading - bill.previous_reading
    total_bill = units_consumed * bill.rate_per_unit
    per_student_bill = total_bill / occupants if occupants > 0 else total_bill

    # Save to database
    bill_dict = bill.model_dump()
    bill_dict["bill_date"] = str(bill_dict["bill_date"])
    bill_dict["units_consumed"] = units_consumed
    bill_dict["total_bill"] = total_bill
    bill_dict["per_student_bill"] = per_student_bill
    bill_dict["occupants"] = occupants

    result = await bills_collection.insert_one(bill_dict)
    new_bill = await bills_collection.find_one({"_id": result.inserted_id})
    return bill_helper(new_bill)

# ===============================
# 5. UPDATE BILL
# ===============================
@router.put("/{bill_id}")
async def update_bill(bill_id: str, bill: BillUpdate):
    """Update bill readings or rate"""
    update_data = {k: v for k, v in bill.model_dump().items() if v is not None}

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await bills_collection.update_one(
        {"_id": ObjectId(bill_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bill not found")

    updated = await bills_collection.find_one({"_id": ObjectId(bill_id)})
    return bill_helper(updated)

# ===============================
# 6. DELETE BILL
# ===============================
@router.delete("/{bill_id}")
async def delete_bill(bill_id: str):
    """Delete a bill"""
    result = await bills_collection.delete_one({"_id": ObjectId(bill_id)})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bill not found")

    return {"message": "Bill deleted successfully"}

# ===============================
# 7. GET BILL SUMMARY FOR A ROOM/MONTH
# ===============================
@router.get("/summary/{room_id}/{month}")
async def get_bill_summary(room_id: str, month: str):
    """
    Get complete bill summary for a room in a specific month
    Shows each student's share
    """
    bill = await bills_collection.find_one({
        "room_id": room_id,
        "month": month
    })

    if not bill:
        raise HTTPException(
            status_code=404,
            detail=f"No bill found for room {room_id} in {month}"
        )

    # Get all students in this room
    try:
        parts = room_id.split("-")
        floor_number = int(parts[0].replace("F", ""))
        room_number = int(parts[1].replace("R", ""))
    except:
        raise HTTPException(status_code=400, detail="Invalid room_id format")

    students = []
    async for student in students_collection.find({
        "floor_number": floor_number,
        "room_number": room_number,
        "is_active": True
    }):
        students.append({
            "student_id": str(student["_id"]),
            "student_name": student["full_name"],
            "electricity_share": bill["per_student_bill"]
        })

    b = bill_helper(bill)
    b["students"] = students
    return b