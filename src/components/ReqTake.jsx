import React from "react";

export default function ReqTake({ requestMode, unitOptions, unit, handleUnitSelect, normalizeUnit }) {
  return requestMode ? (
    
    <span className="px-1 text-[13px] text-[#7f8ca1] max-[520px]:text-[12px]">
      Take
      <span className="ml-1.5 inline-flex overflow-hidden rounded border border-gray-300">
        {unitOptions.map((unitValue) => (
          <button
            key={unitValue}
            type="button"
            onClick={() => handleUnitSelect(unitValue)}
            className={`h-7 min-w-[30px] px-2 text-[12px] font-semibold leading-none uppercase max-[520px]:h-6 max-[520px]:px-1.5 max-[520px]:text-[11px] ${
              normalizeUnit(unit) === unitValue
                ? "bg-[#dfe8fa] text-[#1d3664]"
                : "bg-white text-slate-500"
            }`}
          >
            {unitValue}
          </button>
        ))}
      </span>
    </span>
  ) : (
   
    <span className="px-1 text-[13px] text-[#7f8ca1] max-[520px]:text-[12px]">
      Request
      <span className="ml-1.5 inline-flex overflow-hidden rounded border border-gray-300">
        {unitOptions.map((unitValue) => (
          <button
            key={unitValue}
            type="button"
            onClick={() => handleUnitSelect(unitValue)}
            className={`h-7 min-w-[30px] px-2 text-[12px] font-semibold leading-none uppercase max-[520px]:h-6 max-[520px]:px-1.5 max-[520px]:text-[11px] ${
              normalizeUnit(unit) === unitValue
                ? "bg-[#dfe8fa] text-[#1d3664]"
                : "bg-white text-slate-500"
            }`}
          >
            {unitValue}
          </button>
        ))}
      </span>
    </span>
  );
}
