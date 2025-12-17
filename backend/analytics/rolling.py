def rolling_corr(x, y, window):
    return x.rolling(window).corr(y)
