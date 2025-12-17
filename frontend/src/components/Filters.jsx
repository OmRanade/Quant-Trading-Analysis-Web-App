import React from "react";
import "../pages/Dashboard.css";

const Filters = ({
  symbols = [],
  timeframes = [],
  selectedSymbol,
  selectedTimeframe,
  onChange,
}) => {
  return (
    <div className="filters">
      <select
        value={selectedSymbol}
        onChange={(e) => onChange("symbol", e.target.value)}
      >
        {symbols.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        value={selectedTimeframe}
        onChange={(e) => onChange("timeframe", e.target.value)}
      >
        {timeframes.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Filters;
