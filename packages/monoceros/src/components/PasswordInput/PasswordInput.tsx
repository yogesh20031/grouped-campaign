"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "../../lib/utils";
import { CheckCircle2, Eye, EyeOff, Info } from "lucide-react";
import { z } from "zod";

import { Card, CardContent } from "../Card";
import { InputGroup, InputGroupButton, InputGroupInput } from "../InputGroup";

function createPasswordSchema(config?: {
  minLength?: number;
  minUppercase?: number;
  minLowercase?: number;
  minNumbers?: number;
  minSpecial?: number;
  specialPattern?: RegExp | string;
}) {
  const {
    minLength = 8,
    minUppercase = 1,
    minLowercase = 1,
    minNumbers = 1,
    minSpecial = 1,
    specialPattern = /[@$!%*?&]/,
  } = config || {};

  const requirements = [
    {
      key: "minLength",
      message: `At least ${minLength} characters`,
      validator: (v: string) => v.length >= minLength,
    },
    {
      key: "uppercase",
      message: `At least ${minUppercase} uppercase letter(s)`,
      validator: (v: string) =>
        (v.match(/[A-Z]/g) || []).length >= minUppercase,
    },
    {
      key: "lowercase",
      message: `At least ${minLowercase} lowercase letter(s)`,
      validator: (v: string) =>
        (v.match(/[a-z]/g) || []).length >= minLowercase,
    },
    {
      key: "numbers",
      message: `At least ${minNumbers} number(s)`,
      validator: (v: string) => (v.match(/[0-9]/g) || []).length >= minNumbers,
    },
    {
      key: "special",
      message: `At least ${minSpecial} special character(s)`,
      validator: (v: string) =>
        (v.match(specialPattern) || []).length >= minSpecial,
    },
  ] as const;

  let schema = z.string();
  requirements.forEach((r) => {
    schema = schema.refine(r.validator, r.message);
  });

  return { schema, requirements };
}

interface PasswordInputProps {
  minLength?: number;
  minUppercase?: number;
  minLowercase?: number;
  minNumbers?: number;
  minSpecial?: number;
  specialPattern?: RegExp | string;
  /** Wrapper className applied to the component root */
  className?: string;
  /** Class name applied to the input element */
  inputClassName?: string;
  placeholder?: string;
}

export function PasswordInput(props: PasswordInputProps) {
  const {
    placeholder,
    className,
    inputClassName,
    minLength,
    minUppercase,
    minLowercase,
    minNumbers,
    minSpecial,
    specialPattern,
    ...inputProps
  } = props;

  const id = useId();
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => setIsVisible((p) => !p);

  const { requirements } = createPasswordSchema({
    minLength,
    minUppercase,
    minLowercase,
    minNumbers,
    minSpecial,
    specialPattern,
  });

  const requirementStatus = useMemo(() => {
    return requirements.map((r) => ({
      ...r,
      met: r.validator(password),
    }));
  }, [password, requirements]);

  const strengthScore = requirementStatus.filter((r) => r.met).length;
  const totalRequirements = requirementStatus.length;

  const getStrengthText = (score: number, total: number) => {
    if (score <= Math.floor(total / 3))
      return { text: "Weak", color: "text-destructive-500" };
    if (score < total) return { text: "Medium", color: "text-text-primary" };
    return { text: "Strong", color: "text-success" };
  };
  const strengthInfo = getStrengthText(strengthScore, totalRequirements);

  return (
    <div className={cn("flex w-full flex-col gap-6", className)}>
      <div className="relative">
        <InputGroup
          className="w-full max-w-md"
          dataTestId="input-group-default"
        >
          <InputGroupInput
            dataTestId={"password"}
            id={id}
            className={cn("w-full rounded-md pr-10", inputClassName)}
            placeholder={placeholder ?? "Enter your password"}
            type={isVisible ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            {...inputProps}
          />
          <InputGroupButton
            dataTestId="input-group-button"
            onClick={toggleVisibility}
            size="sm"
            className="absolute top-1/2 right-3 -translate-y-1/2 bg-transparent p-0 hover:bg-transparent hover:shadow-none focus:ring-0 focus:ring-offset-0"
          >
            {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
          </InputGroupButton>
        </InputGroup>
      </div>

      {password ? (
        <>
          <div className="flex items-center justify-between text-sm">
            <div className="flex gap-2">
              <span>Password strength:</span>
              <span className={strengthInfo.color}>{strengthInfo.text}</span>
            </div>
            <span>
              {strengthScore}/{totalRequirements}
            </span>
          </div>

          <div className="flex gap-1">
            <div
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                strengthScore === totalRequirements
                  ? "bg-green-500"
                  : strengthScore >= Math.ceil(totalRequirements / 2)
                    ? "bg-yellow-500"
                    : "bg-red-500",
              )}
              style={{ width: `${(strengthScore / totalRequirements) * 100}%` }}
            />
          </div>

          <Card data-testid={"password"} className="mt-2 p-4">
            <CardContent data-testid={"password"}>
              <div className="flex items-center gap-2 text-sm">
                <Info size={14} />
                <span>Password requirements</span>
              </div>
              <ul className="mt-2 space-y-1">
                {requirementStatus.map((r) => (
                  <li key={r.key} className="flex items-center gap-2">
                    <div
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-full",
                        r.met ? "bg-success-200" : "bg-secondary",
                      )}
                    >
                      {r.met ? (
                        <CheckCircle2 size={14} className="text-success-600" />
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        r.met ? "text-success-700" : "text-muted-foreground",
                      )}
                    >
                      {r.message}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
