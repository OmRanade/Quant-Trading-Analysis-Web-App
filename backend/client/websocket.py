import json, asyncio, websockets
from datetime import datetime
from models.tick import tick_schema
from client.buffer import add_tick

async def connect(symbol):
    url = f"wss://fstream.binance.com/ws/{symbol}@trade"
    async with websockets.connect(url) as ws:
        print(f"[WS] Connected to {symbol}")
        async for msg in ws:
            data = json.loads(msg)
            tick = tick_schema(
                data["s"],
                float(data["p"]),
                float(data["q"]),
                datetime.fromtimestamp(data["T"] / 1000)
            )
            add_tick(tick)

async def start(symbols):
    await asyncio.gather(*(connect(s) for s in symbols))
