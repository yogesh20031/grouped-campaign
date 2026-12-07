"use client";

import { useState } from "react";

import { UserRole } from "@gc/shared";

import { LoginForm } from "./LoginForm";
import { SignUpForm } from "./SignUpForm";

type CreatorAuthMode = "login" | "signUp";
type CreatorAuthPanelProps = { demoLogin?: { email: string; password: string } };

// Creator login and sign-up, shown inside the creator phone (see /creator-login).
export function CreatorAuthPanel({ demoLogin }: CreatorAuthPanelProps) {
  const [mode, setMode] = useState<CreatorAuthMode>("login");
  const isLogin = mode === "login";

  return (
    <div className="space-y-5" data-testid="creator-auth">
      <div className="space-y-1">
        <p className="text-primary text-lg font-semibold">Veel for creators</p>
        <p className="text-muted-foreground text-xs">
          {isLogin ? "Log in to see your collabs." : "Make videos for brands and get paid."}
        </p>
      </div>
      {isLogin ? (
        <LoginForm
          role={UserRole.CREATOR}
          defaultEmail={demoLogin?.email}
          defaultPassword={demoLogin?.password}
          footer={
            <ModeSwitch prompt="New creator?" label="Sign up" onClick={() => setMode("signUp")} />
          }
        />
      ) : (
        <SignUpForm
          role={UserRole.CREATOR}
          footer={
            <ModeSwitch prompt="Have an account?" label="Log in" onClick={() => setMode("login")} />
          }
        />
      )}
    </div>
  );
}

type ModeSwitchProps = { prompt: string; label: string; onClick: () => void };

function ModeSwitch({ prompt, label, onClick }: ModeSwitchProps) {
  return (
    <>
      {prompt}{" "}
      <button type="button" onClick={onClick} className="text-primary font-medium">
        {label}
      </button>
    </>
  );
}
