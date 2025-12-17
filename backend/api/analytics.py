from fastapi import APIRouter, Depends, Query
from core.database import ticks_col
from core.security import get_current_user
import pandas as pd
from analytics.price_stats import price_stats
from utils.sampler import resample_ticks
from analytics.spread_zscore import calculate_spread_zscore

router = APIRouter(prefix="/analytics")

# Existing resampled stats endpoint remains

@router.get("/pair")
def pair_stats(
    symbol1: str = Query(...),
    symbol2: str = Query(...),
    interval: str = Query('1m'),
    user=Depends(get_current_user)
):
    """
    Returns spread and z-score between two symbols for trading signals
    """
    df1 = pd.DataFrame(list(ticks_col.find({"symbol": symbol1})))
    df2 = pd.DataFrame(list(ticks_col.find({"symbol": symbol2})))

    df1 = resample_ticks(df1, interval)
    df2 = resample_ticks(df2, interval)

    return calculate_spread_zscore(df1, df2)
