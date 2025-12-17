def resampled_schema(symbol, timeframe, o, h, l, c, v, ts):
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "open": o,
        "high": h,
        "low": l,
        "close": c,
        "volume": v,
        "timestamp": ts
    }
