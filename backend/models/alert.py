def alert_schema(symbol, metric, threshold):
    return {
        "symbol": symbol,
        "metric": metric,
        "threshold": threshold,
        "active": True
    }
