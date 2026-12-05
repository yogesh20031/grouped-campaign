import { startTransition } from "react";
import type { FormEvent } from "react";

// React resets a form after its action finishes, which wipes what the user typed when the server
// sends back field errors. Running the same action from onSubmit keeps every value in place.
export function submitWithoutReset(formAction: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
}
