import pandas as pd

def resample_ticks(df, interval='1m'):
    if df.empty:
        return df

    df = df.copy()
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    df = df.set_index('timestamp')

    ohlc = df['price'].resample(interval).ohlc()
    volume = df['qty'].resample(interval).sum()

    resampled = ohlc.join(volume.rename('volume'))

    # Fill NaN with None
    resampled = resampled.where(pd.notnull(resampled), None)
    return resampled.reset_index()
