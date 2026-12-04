import * as React from "react";
import { cn } from "../../lib/utils";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { type VariantProps } from "class-variance-authority";
import { UserRound } from "lucide-react";

import { avatarVariants } from "./avatarVariants";

type AvatarVariant = NonNullable<
  VariantProps<typeof avatarVariants>["variant"]
>;

const AvatarVariantContext = React.createContext<AvatarVariant>("default");

function Avatar({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> &
  VariantProps<typeof avatarVariants>) {
  return (
    <AvatarVariantContext.Provider value={variant ?? "default"}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        className={cn(
          "relative flex size-8 shrink-0 overflow-visible rounded-full",
          avatarVariants({ variant }),
          className,
        )}
        {...props}
      />
    </AvatarVariantContext.Provider>
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  const variant = React.useContext(AvatarVariantContext);
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full overflow-hidden object-cover",
        avatarVariants({ variant }),
        className,
      )}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  const variant = React.useContext(AvatarVariantContext);
  const isFallbackEmpty =
    children == null ||
    (typeof children === "string" && children.trim() === "");

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "bg-card flex size-full items-center justify-center overflow-hidden rounded-full",
        avatarVariants({ variant }),
        className,
      )}
      {...props}
    >
      {isFallbackEmpty ? (
        <UserRound aria-hidden="true" className="size-6" strokeWidth={1} />
      ) : (
        children
      )}
    </AvatarPrimitive.Fallback>
  );
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex items-center -space-x-2", className)}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback, AvatarImage, AvatarGroup };
export type { AvatarVariant };
