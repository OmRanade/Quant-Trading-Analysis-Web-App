from core.database import alerts_col, ticks_col
from datetime import datetime

def check_alert(value, threshold):
    """Returns True if value exceeds threshold"""
    return abs(value) >= threshold

def get_alert_history(symbol: str):
    """
    Returns list of alerts triggered with timestamp and value
    """
    triggered_alerts = []
    alerts = list(alerts_col.find({"symbol": symbol, "active": True}))
    ticks = list(ticks_col.find({"symbol": symbol}))
    
    for alert in alerts:
        threshold = alert["threshold"]
        metric = alert["metric"]
        for tick in ticks:
            value = tick["price"]  # For simplicity, assuming metric is price
            if check_alert(value, threshold):
                triggered_alerts.append({
                    "symbol": symbol,
                    "metric": metric,
                    "threshold": threshold,
                    "triggered_at": tick["timestamp"],
                    "value": value
                })
    return triggered_alerts
