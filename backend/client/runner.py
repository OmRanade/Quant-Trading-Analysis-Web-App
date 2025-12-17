import threading
import asyncio
from client.websocket import start
from client.buffer import flush

def run(symbols):
    threading.Thread(target=flush, daemon=True).start()
    asyncio.run(start(symbols))

if __name__ == "__main__":
    symbols = ["btcusdt", "ethusdt"]
    run(symbols)
