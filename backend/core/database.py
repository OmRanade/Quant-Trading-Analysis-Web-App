from pymongo import MongoClient
from core.config import MONGO_URI

client = MongoClient(MONGO_URI)
db = client["quant_backend"]

users_col = db["users"]
ticks_col = db["ticks"]
alerts_col = db["alerts"]
