from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from core.security import get_current_user
from core.database import alerts_col
from alerts.engine import get_alert_history
from datetime import datetime

router = APIRouter(prefix="/alerts", tags=["alerts"])

# =========================
# Pydantic model for creating alert
# =========================
class AlertCreate(BaseModel):
    symbol: str = Field(..., example="BTCUSDT")
    metric: str = Field(..., example="zscore")
    threshold: float = Field(..., example=2.0)

# =========================
# GET Alert History
# =========================
@router.get("/history/{symbol}")
def alert_history(symbol: str, user=Depends(get_current_user)):
    """
    Returns triggered alert history for a symbol
    """
    history = get_alert_history(symbol)
    return history

# =========================
# CREATE Alert
# =========================
@router.post("/create")
def create_alert(alert: AlertCreate, user=Depends(get_current_user)):
    """
    Create a new alert for a symbol, metric, and threshold
    """
    # Validate metric (optional, can be customized)
    valid_metrics = ["zscore", "spread"]
    if alert.metric.lower() not in valid_metrics:
        raise HTTPException(status_code=400, detail=f"Invalid metric. Choose from {valid_metrics}")

    # Insert into MongoDB
    new_alert = {
        "symbol": alert.symbol.upper(),
        "metric": alert.metric.lower(),
        "threshold": alert.threshold,
        "triggered_at": None,
        "value": None,
        "status": "active",
        "created_at": datetime.utcnow()
    }

    result = alerts_col.insert_one(new_alert)
    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to create alert")

    return {"message": "Alert created successfully", "alert_id": str(result.inserted_id)}

@router.get("/active")
def active_alerts(symbol: str = None, user=Depends(get_current_user)):
    """
    Returns a list of active alerts (status: "active").
    Filters by symbol if provided.
    """
    query = {"status": "active"}
    
    # Optionally filter by symbol if passed as a query parameter
    if symbol:
        query["symbol"] = symbol.upper()
        
    # Retrieve active alerts from MongoDB, excluding the MongoDB internal ID (_id)
    # and sorting by creation date.
    active_list = list(alerts_col.find(query, {"_id": 0}).sort("created_at", -1))
    
    return active_list