from core.database import ticks_col
from threading import Lock
import time

BUFFER = []
LOCK = Lock()
BATCH_SIZE = 500
FLUSH_INTERVAL = 2

def add_tick(tick):
    with LOCK:
        BUFFER.append(tick)

def flush():
    global BUFFER
    while True:
        time.sleep(FLUSH_INTERVAL)
        with LOCK:
            if len(BUFFER) >= BATCH_SIZE:
                ticks_col.insert_many(BUFFER)
                BUFFER = []
