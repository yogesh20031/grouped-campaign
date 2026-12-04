"use client";

import React, { useState } from "react";
import { Badge, Button, Input, Label } from "../..";

import { ClockSvg } from "./ClockSvg";

interface AnalogClockProps {
  is12Hour: boolean;
  showTimeLabel: boolean;
  setTimeState: React.Dispatch<
    React.SetStateAction<{
      hour: string;
      minuteState: string;
      secondState: string;
      periodState: string;
    }>
  >;
}

const AnalogClock: React.FC<AnalogClockProps> = ({
  is12Hour,
  showTimeLabel,
  setTimeState,
}) => {
  const [hour, setHour] = useState("09");
  const [minute, setMinute] = useState("41");
  const [isSelectingHour, setIsSelectingHour] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredValue, setHoveredValue] = useState<{
    hour?: string;
    minute?: string;
  }>({});
  const [period, setPeriod] = useState("AM");

  const getValueFromAngle = (angle: number, isHour: boolean) => {
    const normalizedAngle = ((angle % 360) + 360) % 360;
    if (isHour) {
      let hours = Math.round((normalizedAngle / 360) * 12) % 12;
      if (hours === 0) hours = 12;
      return hours;
    } else {
      return Math.round((normalizedAngle / 360) * 60) % 60;
    }
  };

  const getAngleFromPosition = (x: number, y: number): number => {
    return Math.atan2(y, x) * (180 / Math.PI) + 90;
  };

  const handleClockMouseDown = (
    event: React.MouseEvent<SVGSVGElement, MouseEvent>,
  ) => {
    setIsDragging(true);
    updateTimeFromPosition(event);
  };

  const handleClockMouseMove = (
    event: React.MouseEvent<SVGSVGElement, MouseEvent>,
  ) => {
    if (!isDragging) {
      const rect = event.currentTarget.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const x = event.clientX - rect.left - centerX;
      const y = event.clientY - rect.top - centerY;

      const angle = getAngleFromPosition(x, y);

      if (isSelectingHour) {
        const hoveredHour = getValueFromAngle(angle, true);
        setHoveredValue({ hour: hoveredHour.toString().padStart(2, "0") });
      } else {
        const hoveredMinute = getValueFromAngle(angle, false);
        setHoveredValue({
          minute: hoveredMinute.toString().padStart(2, "0"),
        });
      }
      return;
    }

    updateTimeFromPosition(event);
  };

  const handleClockMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      setHoveredValue({});
      if (isSelectingHour) {
        setIsSelectingHour(false);
      } else {
        setIsSelectingHour(true);
      }
    }
  };

  const handleClockMouseLeave = () => {
    setHoveredValue({});
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const updateTimeFromPosition = (
    event: React.MouseEvent<SVGSVGElement, MouseEvent>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const x = event.clientX - rect.left - centerX;
    const y = event.clientY - rect.top - centerY;

    const angle = getAngleFromPosition(x, y);

    if (isSelectingHour) {
      const selectedHour = getValueFromAngle(angle, true);
      let finalHour = selectedHour;

      if (!is12Hour && period === "PM" && selectedHour !== 12) {
        finalHour = selectedHour + 12;
      } else if (!is12Hour && period === "AM" && selectedHour === 12) {
        finalHour = 0;
      }

      const newHour = finalHour.toString().padStart(2, "0");
      setHour(newHour);
      setHoveredValue({ hour: newHour });
      setTimeState((prev) => ({ ...prev, hour: newHour, periodState: period }));
    } else {
      const selectedMinute = getValueFromAngle(angle, false);
      const newMinute = selectedMinute.toString().padStart(2, "0");
      setMinute(newMinute);
      setHoveredValue({ minute: newMinute });
      setTimeState((prev) => ({ ...prev, minuteState: newMinute }));
    }
  };

  return (
    <div className="flex h-full items-center justify-center p-2">
      <div className=" ">
        <div className="flex flex-col items-center space-y-8">
          {showTimeLabel && (
            <div className="space-y-4 text-center">
              <div className="flex items-center gap-2 font-light tracking-wider">
                <div className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <Label className="mx-auto text-sm">Hour</Label>
                    <Input
                      dataTestId="analog-hour-input"
                      type="text"
                      value={hour}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const raw = e.target.value.replace(/\D/g, "");
                        if (raw === "") {
                          setHour("");
                          return;
                        }
                        if (raw.length > 2) return;
                        const n = parseInt(raw, 10);
                        if (Number.isNaN(n)) return;
                        if (is12Hour) {
                          if (n > 12) {
                            setHour("12");
                            return;
                          }
                        } else {
                          if (n > 23) {
                            setHour("23");
                            return;
                          }
                        }
                        setHour(raw);
                      }}
                      onBlur={() => {
                        if (hour === "" || hour === "0") {
                          setHour(is12Hour ? "01" : "00");
                        } else if (hour.length === 1) {
                          setHour(hour.padStart(2, "0"));
                        } else if (is12Hour && hour === "00") {
                          setHour("01");
                        }
                        setTimeState((prev) => ({ ...prev, hour: hour }));
                      }}
                      onFocus={() => setIsSelectingHour(true)}
                      className={`h-[3rem] w-[5rem] text-center !text-xl font-semibold shadow-sm transition-all duration-300 hover:shadow-md ${
                        isSelectingHour
                          ? "bg-secondary text-primary-900 shadow-md"
                          : "text-primary-300 bg-white shadow-sm hover:shadow-md"
                      }`}
                      data-testid="analog-hour-input"
                      maxLength={2}
                    />
                  </div>
                  <span className="text-2xl font-thin text-slate-400">:</span>
                  <div className="flex flex-col">
                    <Label className="mx-auto text-sm">min</Label>
                    <Input
                      dataTestId="analog-minute-input"
                      type="text"
                      value={minute}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const raw = e.target.value.replace(/\D/g, "");
                        if (raw === "") {
                          setMinute("");
                          return;
                        }
                        if (raw.length > 2) return;
                        const n = parseInt(raw, 10);
                        if (Number.isNaN(n)) return;
                        if (n > 59) {
                          setMinute("59");
                          return;
                        }
                        setMinute(raw);
                      }}
                      onBlur={() => {
                        if (minute === "" || minute === "0") {
                          setMinute("00");
                        } else if (minute.length === 1) {
                          setMinute(minute.padStart(2, "0"));
                        }
                        setTimeState((prev) => ({
                          ...prev,
                          minuteState: minute,
                        }));
                      }}
                      onFocus={() => setIsSelectingHour(false)}
                      className={`h-[3rem] w-[5rem] rounded-xl text-center !text-xl text-lg font-semibold shadow-sm transition-all duration-300 ${
                        !isSelectingHour
                          ? "bg-secondary text-primary-900 shadow-md"
                          : "text-primary-300 bg-white hover:shadow-md"
                      }`}
                      data-testid="analog-minute-input"
                      maxLength={2}
                    />
                  </div>
                </div>
                {is12Hour && (
                  <Badge
                    variant="secondary"
                    onClick={() => {
                      const newPeriod = period === "AM" ? "PM" : "AM";
                      setPeriod(newPeriod);
                      setTimeState((prev) => ({
                        ...prev,
                        periodState: newPeriod,
                      }));
                    }}
                    className="mt-5 ml-2 p-2"
                    data-testid={`analog-period-toggle`}
                    aria-label="Toggle AM/PM"
                  >
                    {period}
                  </Badge>
                )}
              </div>

              <p className="text-sm font-medium text-slate-500">
                {isSelectingHour ? "Select Hour" : "Select Minute"}
              </p>
            </div>
          )}

          <div className="relative">
            <div
              className={`absolute inset-0 rounded-full transition-all duration-700 ${
                isSelectingHour ? "bg-indigo-400/30" : "bg-blue-400/30"
              }`}
              style={{ transform: "scale(0.85)" }}
            />

            <ClockSvg
              isSelectingHour={isSelectingHour}
              hour={hour}
              minute={minute}
              isDragging={isDragging}
              hoveredValue={hoveredValue}
              onMouseDown={handleClockMouseDown}
              onMouseMove={handleClockMouseMove}
              onMouseUp={handleClockMouseUp}
              onMouseLeave={handleClockMouseLeave}
            />
          </div>

          {is12Hour && (
            <div className="bg-secondary flex gap-1 p-1 shadow-inner">
              {["AM", "PM"].map((p) => (
                <Button
                  key={p}
                  onClick={() => {
                    setPeriod(p);
                    setTimeState((prev) => ({ ...prev, periodState: p }));
                  }}
                  dataTestId={`timepicker-period-${p}`}
                  variant={p === period ? "default" : "secondary"}
                >
                  {p}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export { AnalogClock };
