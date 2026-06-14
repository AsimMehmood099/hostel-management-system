# models/bill.py

from pydantic import BaseModel
from typing import Optional
from datetime import date

class BillCreate(BaseModel):
    """Used when creating electricity bill"""
    room_id: str
    month: str                        # e.g. "June-2026"
    previous_reading: float           # Last month meter reading
    current_reading: float            # This month meter reading
    rate_per_unit: float = 50.0      # Cost per unit in PKR
    bill_date: date

class BillUpdate(BaseModel):
    """Used when updating a bill"""
    current_reading: Optional[float] = None
    rate_per_unit: Optional[float] = None

class BillResponse(BaseModel):
    """Used when returning bill data"""
    id: str
    room_id: str
    month: str
    previous_reading: float
    current_reading: float
    units_consumed: float             # current - previous
    rate_per_unit: float
    total_bill: float                 # units x rate
    per_student_bill: float           # total / occupants
    bill_date: date