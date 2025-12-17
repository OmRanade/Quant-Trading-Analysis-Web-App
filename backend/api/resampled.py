from fastapi import APIRouter, Depends, Query
from core.database import ticks_col
from core.security import get_current_user
from utils.sampler import resample_ticks
import pandas as pd

router = APIRouter(prefix="/api/resampled")

@router.get("/ohlc")
def get_ohlc(
    symbol: str = Query(...),
    interval: str = Query('1m'),
    limit: int = Query(100),
    user=Depends(get_current_user)
):
    """Get OHLC resampled data"""
    ticks = list(ticks_col.find({"symbol": symbol}).limit(limit * 10))
    
    if not ticks:
        return {"symbol": symbol, "interval": interval, "data": []}
    
    df = pd.DataFrame(ticks)
    resampled_df = resample_ticks(df, interval)
    
    data = resampled_df.to_dict('records')
    for item in data:
        if 'timestamp' in item and pd.notna(item['timestamp']):
            item['timestamp'] = item['timestamp'].isoformat()
    
    return {
        "symbol": symbol,
        "interval": interval,
        "data": data[:limit]
    }

@router.get("/multiple")
def get_multiple_ohlc(
    symbols: str = Query(...),
    interval: str = Query('1m'),
    user=Depends(get_current_user)
):
    """Get OHLC data for multiple symbols"""
    symbol_list = symbols.split(',')
    result = {}
    
    for symbol in symbol_list:
        ticks = list(ticks_col.find({"symbol": symbol.strip()}).limit(500))
        if ticks:
            df = pd.DataFrame(ticks)
            resampled_df = resample_ticks(df, interval)
            data = resampled_df.to_dict('records')
            for item in data:
                if 'timestamp' in item and pd.notna(item['timestamp']):
                    item['timestamp'] = item['timestamp'].isoformat()
            result[symbol] = data[:100]
        else:
            result[symbol] = []
    
    return result
