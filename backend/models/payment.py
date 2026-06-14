# models/payment.py

from pydantic import BaseModel
from typing import Optional
from datetime import date

class PaymentCreate(BaseModel):
    """Used when recording a payment"""
    student_id: str
    room_id: str
    amount: float
    payment_date: date
    month: str                    # e.g. "June-2026"
    payment_type: str             # "rent" or "electricity" or "deposit"
    is_paid: bool = False

class PaymentUpdate(BaseModel):
    """Used when updating a payment"""
    amount: Optional[float] = None
    is_paid: Optional[bool] = None

class PaymentResponse(BaseModel):
    """Used when returning payment data"""
    id: str
    student_id: str
    room_id: str
    amount: float
    payment_date: date
    month: str
    payment_type: str
    is_paid: bool