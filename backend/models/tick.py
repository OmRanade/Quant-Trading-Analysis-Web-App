def tick_schema(symbol, price, qty, timestamp):
    return {
        "symbol": symbol,
        "price": price,
        "qty": qty,
        "timestamp": timestamp
    }
