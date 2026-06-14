# models/student.py

from pydantic import BaseModel
from typing import Optional
from datetime import date

class StudentCreate(BaseModel):
    """Used when ADDING a new student"""
    full_name: str
    cnic: str
    phone: str
    emergency_contact: str
    floor_number: int
    room_number: int
    bed_number: int
    joining_date: date
    security_deposit: float = 5000.0
    is_active: bool = True

class StudentUpdate(BaseModel):
    """Used when UPDATING an existing student"""
    full_name: Optional[str] = None
    phone: Optional[str] = None
    emergency_contact: Optional[str] = None
    is_active: Optional[bool] = None

class StudentResponse(BaseModel):
    """Used when RETURNING student data to frontend"""
    id: str
    full_name: str
    cnic: str
    phone: str
    emergency_contact: str
    floor_number: int
    room_number: int
    bed_number: int
    joining_date: date
    security_deposit: float
    is_active: bool