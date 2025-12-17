from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from core.database import ticks_col
from core.security import get_current_user
from utils.sampler import resample_ticks
import io, csv
import pandas as pd

router = APIRouter(prefix="/export")

@router.get("/{symbol}")
def export_csv(
    symbol: str,
    interval: str = Query(None, description="Optional resample interval: 1s,1m,5m"),
    user=Depends(get_current_user)
):
    data = list(ticks_col.find({"symbol": symbol}))
    df = pd.DataFrame(data)

    if interval:
        df = resample_ticks(df, interval)

    buffer = io.StringIO()
    writer = csv.writer(buffer)

    writer.writerow(df.columns)
    for row in df.itertuples(index=False):
        writer.writerow(row)

    buffer.seek(0)
    return StreamingResponse(
        buffer,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={symbol}.csv"}
    )
