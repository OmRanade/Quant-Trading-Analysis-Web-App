from fastapi import APIRouter, Depends, Query
from core.database import ticks_col
from core.security import get_current_user
from datetime import datetime
from typing import Optional

router = APIRouter(prefix="/api/ticks")

@router.get("/symbols")
def get_symbols(user=Depends(get_current_user)):
    """Get all unique symbols in the database"""
    symbols = ticks_col.distinct("symbol")
    return {"symbols": symbols}

@router.get("/latest")
def get_latest_ticks(
    symbol: str = Query(...),
    limit: int = Query(100),
    user=Depends(get_current_user)
):
    """Get latest ticks for a symbol"""
    ticks = list(
        ticks_col.find({"symbol": symbol})
        .sort("timestamp", -1)
        .limit(limit)
    )
    for tick in ticks:
        tick["_id"] = str(tick["_id"])
    return {"symbol": symbol, "ticks": ticks, "count": len(ticks)}

@router.get("/range")
def get_ticks_by_range(
    symbol: str = Query(...),
    start_date: str = Query(...),
    end_date: str = Query(...),
    user=Depends(get_current_user)
):
    """Get ticks within a date range"""
    start = datetime.fromisoformat(start_date)
    end = datetime.fromisoformat(end_date)
    
    ticks = list(
        ticks_col.find({
            "symbol": symbol,
            "timestamp": {"$gte": start, "$lte": end}
        }).sort("timestamp", -1)
    )
    for tick in ticks:
        tick["_id"] = str(tick["_id"])
    return {"symbol": symbol, "ticks": ticks, "count": len(ticks)}

@router.get("/{symbol}")
def get_all_ticks(symbol: str, user=Depends(get_current_user)):
    """Get all ticks for a symbol (use with caution for large datasets)"""
    ticks = list(ticks_col.find({"symbol": symbol}).limit(1000))
    for tick in ticks:
        tick["_id"] = str(tick["_id"])
    return {"symbol": symbol, "ticks": ticks, "count": len(ticks)}