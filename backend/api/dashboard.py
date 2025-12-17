from fastapi import APIRouter, Depends, Query
from core.database import ticks_col, alerts_col
from core.security import get_current_user
from collections import defaultdict

router = APIRouter(prefix="/api/dashboard")

@router.get("/stats")
def get_dashboard_stats(user=Depends(get_current_user)):
    """Get overall dashboard statistics"""
    # Count total ticks
    total_ticks = ticks_col.count_documents({})
    
    # Count unique symbols
    symbols = ticks_col.distinct("symbol")
    total_symbols = len(symbols)
    
    # Count active alerts
    active_alerts = alerts_col.count_documents({"active": True})
    
    # Get latest tick time
    latest_tick = ticks_col.find_one(sort=[("timestamp", -1)])
    latest_time = latest_tick["timestamp"] if latest_tick else None
    
    return {
        "total_ticks": total_ticks,
        "total_symbols": total_symbols,
        "active_alerts": active_alerts,
        "latest_update": latest_time,
        "status": "active"
    }

@router.get("/recent-trades")
def get_recent_trades(
    limit: int = Query(10),
    user=Depends(get_current_user)
):
    """Get recent trades across all symbols"""
    ticks = list(
        ticks_col.find()
        .sort("timestamp", -1)
        .limit(limit)
    )
    
    trades = []
    for tick in ticks:
        trades.append({
            "symbol": tick["symbol"],
            "price": tick["price"],
            "qty": tick["qty"],
            "timestamp": tick["timestamp"],
            "_id": str(tick["_id"])
        })
    
    return {"trades": trades}

@router.get("/top-pairs")
def get_top_pairs(
    limit: int = Query(5),
    user=Depends(get_current_user)
):
    """Get top trading pairs by volume"""
    pipeline = [
        {
            "$group": {
                "_id": "$symbol",
                "total_volume": {"$sum": "$qty"},
                "avg_price": {"$avg": "$price"},
                "count": {"$sum": 1},
                "latest_price": {"$last": "$price"}
            }
        },
        {"$sort": {"total_volume": -1}},
        {"$limit": limit}
    ]
    
    result = list(ticks_col.aggregate(pipeline))
    
    pairs = []
    for item in result:
        pairs.append({
            "symbol": item["_id"],
            "volume": float(item["total_volume"]),
            "avg_price": float(item["avg_price"]),
            "latest_price": float(item["latest_price"]),
            "trade_count": item["count"]
        })
    
    return {"pairs": pairs}

@router.get("/portfolio")
def get_portfolio_summary(user=Depends(get_current_user)):
    """Get portfolio summary"""
    symbols = ticks_col.distinct("symbol")
    
    portfolio = []
    for symbol in symbols:
        latest = ticks_col.find_one(
            {"symbol": symbol},
            sort=[("timestamp", -1)]
        )
        if latest:
            portfolio.append({
                "symbol": symbol,
                "price": latest["price"],
                "timestamp": latest["timestamp"]
            })
    
    return {"portfolio": portfolio, "total_assets": len(portfolio)}

