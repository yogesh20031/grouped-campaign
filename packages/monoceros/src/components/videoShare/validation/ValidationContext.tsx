import type { ReactNode } from "react";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";

import type {
  VideoShareCollaboratorMode,
  VideoShareFlow,
  VideoShareState,
} from "../types";
import type { FieldKey } from "./fields";
import type {
  TikTokValidationContext,
  VideoShareValidationOptions,
} from "./runValidation";
import type { FieldError, FieldErrorState, FieldRefCallback } from "./types";
import { validateVideoShareStates } from "./runValidation";

type ErrorsByVideo = Record<string, Partial<Record<string, string>>>;

type ValidationContextValue = {
  errorFor: (key: FieldKey | string) => string | undefined;
  registerRef: (videoId: string, key: FieldKey | string) => FieldRefCallback;
  activeVideoId: string;
};

const ValidationCtx = createContext<ValidationContextValue | null>(null);

export type ValidationHandle = {
  validate: (
    states: Record<string, VideoShareState>,
    options?: VideoShareValidationOptions,
  ) => FieldError | null;
  focus: (err: FieldError) => void;
};

function toErrorMap(errors: FieldError[]): ErrorsByVideo {
  const map: ErrorsByVideo = {};
  for (const err of errors) {
    (map[err.videoId] ??= {})[err.fieldKey as FieldKey] = err.message;
  }
  return map;
}

interface ValidationProviderProps {
  activeVideoId: string;
  states: Record<string, VideoShareState>;
  hasAttemptedSubmit: boolean;
  flow?: VideoShareFlow;
  collaboratorMode?: VideoShareCollaboratorMode;
  tiktokContext?: TikTokValidationContext;
  children: ReactNode;
}

export const ValidationProvider = forwardRef<
  ValidationHandle,
  ValidationProviderProps
>(function ValidationProvider(
  {
    activeVideoId,
    states,
    hasAttemptedSubmit,
    flow = "share",
    collaboratorMode,
    tiktokContext,
    children,
  },
  ref,
) {
  const refs = useRef(new Map<string, HTMLElement>());

  const validationOptions = useMemo<VideoShareValidationOptions>(
    () => ({ flow, collaboratorMode, tiktokContext }),
    [flow, collaboratorMode, tiktokContext],
  );

  const errors = useMemo<ErrorsByVideo>(
    () =>
      hasAttemptedSubmit
        ? toErrorMap(validateVideoShareStates(states, validationOptions))
        : {},
    [hasAttemptedSubmit, states, validationOptions],
  );

  const registerRef = useCallback(
    (videoId: string, key: FieldKey | string): FieldRefCallback =>
      (el: HTMLElement | null) => {
        const k = `${videoId}::${key}`;
        if (el) refs.current.set(k, el);
        else refs.current.delete(k);
      },
    [],
  );

  const errorFor = useCallback(
    (key: FieldKey | string) => errors[activeVideoId]?.[key],
    [errors, activeVideoId],
  );

  useImperativeHandle(
    ref,
    () => ({
      validate: (s, options) => {
        const list = validateVideoShareStates(s, options ?? validationOptions);
        return list[0] ?? null;
      },
      focus: (err) => {
        const el = refs.current.get(`${err.videoId}::${err.fieldKey}`);
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if ("focus" in el && typeof el.focus === "function") {
          el.focus({ preventScroll: true });
        }
      },
    }),
    [validationOptions],
  );

  const ctxValue = useMemo(
    () => ({ errorFor, registerRef, activeVideoId }),
    [errorFor, registerRef, activeVideoId],
  );

  return (
    <ValidationCtx.Provider value={ctxValue}>{children}</ValidationCtx.Provider>
  );
});

const noopRef: FieldRefCallback = () => {};

export function useFieldRef(key: FieldKey | string): FieldRefCallback {
  const ctx = useContext(ValidationCtx);
  if (!ctx) return noopRef;
  return ctx.registerRef(ctx.activeVideoId, key as FieldKey);
}

export function useFieldError(key: FieldKey | string): FieldErrorState {
  const ctx = useContext(ValidationCtx);
  if (!ctx) return { invalid: false };
  const message = ctx.errorFor(key);
  return { message, invalid: !!message };
}
