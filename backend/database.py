# database.py

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

# Load variables from .env file
load_dotenv()

# Read the MongoDB URL from .env file
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")

# The name of our database
DB_NAME = "hostel_management"

# Create the MongoDB client (this is our connection)
client = AsyncIOMotorClient(MONGO_URL)

# Select our database
database = client[DB_NAME]

# --- Collections (like tables in SQL) ---
students_collection = database["students"]
rooms_collection = database["rooms"]
bookings_collection = database["bookings"]
payments_collection = database["payments"]
complaints_collection = database["complaints"]
users_collection = database["users"]
bills_collection = database["bills"]