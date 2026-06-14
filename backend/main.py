# main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import students, rooms, payments, bills

app = FastAPI(
    title="Hostel Management System",
    description="API for managing hostel rooms, students, payments and bills",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Register Routes ---
app.include_router(students.router, prefix="/students", tags=["Students"])
app.include_router(rooms.router, prefix="/rooms", tags=["Rooms"])
app.include_router(payments.router, prefix="/payments", tags=["Payments"])
app.include_router(bills.router, prefix="/bills", tags=["Bills"])

@app.get("/")
async def root():
    return {"message": "Hostel Management System API is running!"}