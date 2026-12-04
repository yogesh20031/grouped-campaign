"use client";

import React from "react";

interface ClockSvgProps {
  isSelectingHour: boolean;
  hour: string;
  minute: string;
  isDragging: boolean;
  hoveredValue: { hour?: string; minute?: string };
  onMouseDown: (event: React.MouseEvent<SVGSVGElement, MouseEvent>) => void;
  onMouseMove: (event: React.MouseEvent<SVGSVGElement, MouseEvent>) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
}

const ClockSvg: React.FC<ClockSvgProps> = ({
  isSelectingHour,
  hour,
  minute,
  isDragging,
  hoveredValue,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
}) => {
  const getNumericHour = () => {
    const hourNum = parseInt(hour, 10);
    return isNaN(hourNum) ? 0 : hourNum;
  };

  const getNumericMinute = () => {
    const minuteNum = parseInt(minute, 10);
    return isNaN(minuteNum) ? 0 : minuteNum;
  };

  const hourAngle = (getNumericHour() % 12) * 30 - 90;
  const minuteAngle = getNumericMinute() * 6 - 90;

  return (
    <svg
      data-testid="analog-clock-svg"
      viewBox="0 0 320 320"
      className={`relative z-10 size-[24rem] transition-all select-none ${
        isDragging ? "scale-105 cursor-grabbing" : "cursor-grab hover:scale-102"
      }`}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
          <feOffset dx="0" dy="2" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.15" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id="hourGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6b7280" />
          <stop offset="100%" stopColor="#6b7280" />
        </linearGradient>

        <linearGradient id="minuteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>

        <radialGradient id="clockFace">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f8fafc" />
        </radialGradient>
      </defs>

      <circle
        cx="160"
        cy="160"
        r="150"
        fill="url(#clockFace)"
        filter="url(#shadow)"
      />

      <circle
        cx="160"
        cy="160"
        r="150"
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="3"
      />

      {Array.from({ length: 12 }, (_, i) => {
        const angle = i * 30 - 90;
        const x1 = 160 + Math.cos((angle * Math.PI) / 180) * 125;
        const y1 = 160 + Math.sin((angle * Math.PI) / 180) * 125;
        const x2 = 160 + Math.cos((angle * Math.PI) / 180) * 140;
        const y2 = 160 + Math.sin((angle * Math.PI) / 180) * 140;

        return (
          <line
            key={`hour-marker-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      })}

      {!isSelectingHour &&
        Array.from({ length: 60 }, (_, i) => {
          const angle = i * 6 - 90;
          const isFiveMinute = i % 5 === 0;
          const innerRadius = isFiveMinute ? 130 : 135;
          const outerRadius = 140;

          const x1 = 160 + Math.cos((angle * Math.PI) / 180) * innerRadius;
          const y1 = 160 + Math.sin((angle * Math.PI) / 180) * innerRadius;
          const x2 = 160 + Math.cos((angle * Math.PI) / 180) * outerRadius;
          const y2 = 160 + Math.sin((angle * Math.PI) / 180) * outerRadius;

          return (
            <line
              key={`minute-marker-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#cbd5e1"
              strokeWidth={isFiveMinute ? 2.5 : 1.5}
            />
          );
        })}

      {Array.from({ length: 12 }, (_, i) => {
        const number = isSelectingHour ? (i === 0 ? 12 : i) : i * 5;

        const angle = i * 30 - 90;
        const radius = 100;
        const x = 160 + Math.cos((angle * Math.PI) / 180) * radius;
        const y = 160 + Math.sin((angle * Math.PI) / 180) * radius;

        const displayHour =
          isDragging && hoveredValue.hour && isSelectingHour
            ? hoveredValue.hour
            : hour;

        const displayMinute =
          isDragging && hoveredValue.minute && !isSelectingHour
            ? hoveredValue.minute
            : minute;

        let currentHourNum = parseInt(displayHour || "12", 10) % 12;
        if (currentHourNum === 0) currentHourNum = 12;

        const currentMinuteNum = parseInt(displayMinute || "0", 10);

        const currentValue = isSelectingHour
          ? currentHourNum
          : currentMinuteNum;
        const isSelected = isSelectingHour
          ? currentValue === number
          : currentValue === number || (currentValue === 0 && number === 0);

        const isHovered = isSelectingHour
          ? hoveredValue.hour &&
            parseInt(hoveredValue.hour) % 12 === (number === 12 ? 0 : number)
          : hoveredValue.minute && parseInt(hoveredValue.minute) === number;

        return (
          <g key={`number-${i}`}>
            {(isSelected || isHovered) && (
              <circle
                cx={x}
                cy={y}
                r="20"
                className="transition-all duration-300"
                fill={
                  isSelected ? "#4119f4" : isHovered ? "#f5f2ff" : "transparent"
                }
              />
            )}

            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={isSelected ? "#ffffff" : isHovered ? "#4119f4" : "#475569"}
              className="text-xl font-medium transition-all duration-300 select-none"
            >
              {isSelectingHour ? number : number.toString().padStart(2, "0")}
            </text>
          </g>
        );
      })}

      <line
        x1="160"
        y1="160"
        x2={160 + Math.cos((hourAngle * Math.PI) / 180) * 60}
        y2={160 + Math.sin((hourAngle * Math.PI) / 180) * 60}
        stroke="url(#hourGrad)"
        strokeWidth={isSelectingHour ? "6" : "4"}
        strokeLinecap="round"
        className="transition-all duration-300"
      />

      {[3, 6, 9, 12].includes(getNumericHour()) && (
        <>
          <line
            x1="160"
            y1="160"
            x2={160 + Math.cos((hourAngle * Math.PI) / 180) * 60}
            y2={160 + Math.sin((hourAngle * Math.PI) / 180) * 60}
            stroke="#000000"
            strokeWidth={isSelectingHour ? "6" : "4"}
            strokeLinecap="round"
            className="transition-all duration-300"
            opacity={0.3}
          />
          <line
            x1="160"
            y1="160"
            x2={160 + Math.cos((hourAngle * Math.PI) / 180) * 60}
            y2={160 + Math.sin((hourAngle * Math.PI) / 180) * 60}
            stroke="url(#hourGrad)"
            strokeWidth={isSelectingHour ? "8" : "6"}
            strokeLinecap="round"
            className="transition-all duration-300"
            opacity={1}
          />
        </>
      )}

      <line
        x1="160"
        y1="160"
        x2={160 + Math.cos((minuteAngle * Math.PI) / 180) * 80}
        y2={160 + Math.sin((minuteAngle * Math.PI) / 180) * 80}
        stroke="url(#minuteGrad)"
        strokeWidth="5"
        strokeLinecap="round"
        className="transition-all duration-300"
      />

      {[0, 15, 30, 45].includes(getNumericMinute()) && (
        <>
          <line
            x1="160"
            y1="160"
            x2={160 + Math.cos((minuteAngle * Math.PI) / 180) * 80}
            y2={160 + Math.sin((minuteAngle * Math.PI) / 180) * 80}
            stroke="#000000"
            strokeWidth="5"
            strokeLinecap="round"
            className="transition-all duration-300"
            opacity={0.3}
          />
          <line
            x1="160"
            y1="160"
            x2={160 + Math.cos((minuteAngle * Math.PI) / 180) * 80}
            y2={160 + Math.sin((minuteAngle * Math.PI) / 180) * 80}
            stroke="#000000"
            strokeWidth="5"
            strokeLinecap="round"
            className="transition-all duration-300"
            opacity={1}
          />
        </>
      )}

      <circle cx="160" cy="160" r="10" fill="white" />
      <circle
        cx="160"
        cy="160"
        r="7"
        fill={isSelectingHour ? "url(#hourGrad)" : "url(#minuteGrad)"}
        className="transition-all duration-300"
      />
    </svg>
  );
};

export { ClockSvg };
