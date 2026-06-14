# routes/payments.py

from fastapi import APIRouter, HTTPException
from models.payment import PaymentCreate, PaymentUpdate, PaymentResponse
from database import payments_collection, students_collection, rooms_collection
from bson import ObjectId
from datetime import date

router = APIRouter()

# --- Helper Function ---
def payment_helper(payment) -> dict:
    return {
        "id": str(payment["_id"]),
        "student_id": payment["student_id"],
        "room_id": payment["room_id"],
        "amount": payment["amount"],
        "payment_date": payment["payment_date"],
        "month": payment["month"],
        "payment_type": payment["payment_type"],
        "is_paid": payment["is_paid"],
    }

# ===============================
# 1. GET ALL PAYMENTS
# ===============================
@router.get("/")
async def get_all_payments():
    """Get all payment records"""
    payments = []
    async for payment in payments_collection.find():
        payments.append(payment_helper(payment))
    return payments

# ===============================
# 2. GET PAYMENTS BY STUDENT
# ===============================
@router.get("/student/{student_id}")
async def get_payments_by_student(student_id: str):
    """Get all payments for a specific student"""

    # Check student exists
    student = await students_collection.find_one({"_id": ObjectId(student_id)})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    payments = []
    async for payment in payments_collection.find({"student_id": student_id}):
        payments.append(payment_helper(payment))

    return {
        "student_name": student["full_name"],
        "total_payments": len(payments),
        "payments": payments
    }

# ===============================
# 3. GET PAYMENTS BY MONTH
# ===============================
@router.get("/month/{month}")
async def get_payments_by_month(month: str):
    """Get all payments for a specific month e.g. June-2026"""
    payments = []
    total_amount = 0

    async for payment in payments_collection.find({"month": month}):
        payments.append(payment_helper(payment))
        if payment["is_paid"]:
            total_amount += payment["amount"]

    return {
        "month": month,
        "total_records": len(payments),
        "total_collected": total_amount,
        "payments": payments
    }

# ===============================
# 4. GET PENDING PAYMENTS
# ===============================
@router.get("/pending/all")
async def get_pending_payments():
    """Get all unpaid payments"""
    payments = []
    async for payment in payments_collection.find({"is_paid": False}):
        # Get student name for each payment
        student = await students_collection.find_one(
            {"_id": ObjectId(payment["student_id"])}
        )
        payment_data = payment_helper(payment)
        payment_data["student_name"] = student["full_name"] if student else "Unknown"
        payments.append(payment_data)

    return {
        "total_pending": len(payments),
        "payments": payments
    }

# ===============================
# 5. ADD NEW PAYMENT
# ===============================
@router.post("/")
async def create_payment(payment: PaymentCreate):
    """Record a new payment"""

    # Check student exists
    student = await students_collection.find_one(
        {"_id": ObjectId(payment.student_id)}
    )
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Check duplicate payment for same student, month and type
    existing = await payments_collection.find_one({
        "student_id": payment.student_id,
        "month": payment.month,
        "payment_type": payment.payment_type
    })
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Payment for {payment.payment_type} already recorded for {payment.month}"
        )

    payment_dict = payment.model_dump()
    payment_dict["payment_date"] = str(payment_dict["payment_date"])

    result = await payments_collection.insert_one(payment_dict)
    new_payment = await payments_collection.find_one({"_id": result.inserted_id})
    return payment_helper(new_payment)

# ===============================
# 6. MARK PAYMENT AS PAID
# ===============================
@router.put("/{payment_id}/mark-paid")
async def mark_payment_paid(payment_id: str):
    """Mark a payment as paid"""
    result = await payments_collection.update_one(
        {"_id": ObjectId(payment_id)},
        {"$set": {"is_paid": True}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Payment not found")

    updated = await payments_collection.find_one({"_id": ObjectId(payment_id)})
    return payment_helper(updated)

# ===============================
# 7. DELETE PAYMENT
# ===============================
@router.delete("/{payment_id}")
async def delete_payment(payment_id: str):
    """Delete a payment record"""
    result = await payments_collection.delete_one({"_id": ObjectId(payment_id)})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Payment not found")

    return {"message": "Payment deleted successfully"}

# ===============================
# 8. GENERATE MONTHLY RENT FOR ALL ACTIVE STUDENTS
# ===============================
@router.post("/generate-rent/{month}")
async def generate_monthly_rent(month: str):
    """
    Auto-generate rent payments for all active students for a given month
    e.g. POST /payments/generate-rent/June-2026
    """
    created = 0
    skipped = 0

    async for student in students_collection.find({"is_active": True}):
        student_id = str(student["_id"])

        # Check if rent already generated for this student this month
        existing = await payments_collection.find_one({
            "student_id": student_id,
            "month": month,
            "payment_type": "rent"
        })
        if existing:
            skipped += 1
            continue

        # Count roommates to split rent
        roommates = await students_collection.count_documents({
            "floor_number": student["floor_number"],
            "room_number": student["room_number"],
            "is_active": True
        })

        # Calculate rent per student
        rent_per_student = 6000.0 / roommates if roommates > 0 else 6000.0

        payment_data = {
            "student_id": student_id,
            "room_id": f"F{student['floor_number']}-R{student['room_number']}",
            "amount": rent_per_student,
            "payment_date": str(date.today()),
            "month": month,
            "payment_type": "rent",
            "is_paid": False
        }

        await payments_collection.insert_one(payment_data)
        created += 1

    return {
        "message": f"Rent generated for {month}",
        "created": created,
        "skipped": skipped
    }