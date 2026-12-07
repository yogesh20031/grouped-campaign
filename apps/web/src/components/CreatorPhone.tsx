import { PHONE_PREFIX } from "@/lib/session-constants";

import { PhoneFrame } from "./PhoneFrame";

// The real creator app, live, beside the brand screens. It runs in a frame with its own login
// (see proxy.ts), so a brand and a creator can both be logged in at once during a demo.
export function CreatorPhone() {
  return (
    <div className="space-y-3">
      <p className="text-center text-sm font-medium">Creator app</p>
      <PhoneFrame dataTestId="creator-phone" className="dark" screenClassName="p-0">
        <iframe
          src={`${PHONE_PREFIX}/creator/jobs`}
          title="Creator app"
          className="size-full border-0"
        />
      </PhoneFrame>
    </div>
  );
}
