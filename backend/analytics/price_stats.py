import pandas as pd
def price_stats(df):
    """
    Works with resampled dataframe (OHLC + volume)
    Returns basic stats: mean, std, VWAP
    """
    import math

    if df.empty:
        return {"mean": None, "std": None, "vwap": None}

    # Convert pandas numeric types to Python float and handle NaN
    def safe_float(val):
        if val is None or pd.isna(val) or math.isinf(val):
            return None
        return float(val)

    mean_price = safe_float(df['close'].mean())
    std_price = safe_float(df['close'].std())
    vwap = safe_float((df['close'] * df['volume']).sum() / df['volume'].sum())

    return {"mean": mean_price, "std": std_price, "vwap": vwap}
