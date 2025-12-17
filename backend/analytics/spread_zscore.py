import pandas as pd
import statsmodels.api as sm

def calculate_spread_zscore(symbol1_df: pd.DataFrame, symbol2_df: pd.DataFrame):
    """
    Computes spread, hedge ratio, z-score between two symbols
    Returns None if insufficient data
    """
    df = pd.merge(symbol1_df, symbol2_df, on='timestamp', suffixes=('_s1','_s2'))
    df = df.dropna()
    
    if len(df) < 2:
        return {"hedge_ratio": None, "spread": None, "zscore": None}

    x = sm.add_constant(df['close_s2'])
    y = df['close_s1']
    model = sm.OLS(y, x).fit()

    # Check if slope exists
    if len(model.params) < 2:
        hedge_ratio = 0  # fallback
    else:
        hedge_ratio = model.params[1]

    spread = df['close_s1'] - hedge_ratio * df['close_s2']
    zscore = (spread - spread.mean()) / spread.std() if spread.std() != 0 else None

    return {
        "hedge_ratio": float(hedge_ratio),
        "spread": float(spread.iloc[-1]),
        "zscore": float(zscore.iloc[-1]) if zscore is not None else None
    }
