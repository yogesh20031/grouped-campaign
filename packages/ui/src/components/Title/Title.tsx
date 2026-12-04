import * as React from "react";
import { cn } from "../../lib/utils";
import { cva } from "class-variance-authority";

type TitleVariant = "page" | "section" | "empty";

const rootVariants = cva("", {
  variants: {
    variant: {
      page: "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
      section:
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
      empty: "flex flex-col items-center gap-4 text-center",
    },
  },
});

const groupVariants = cva("flex flex-col", {
  variants: {
    variant: {
      page: "gap-2",
      section: "gap-1",
      empty: "items-center gap-1.5",
    },
  },
});

const headingVariants = cva("text-pretty", {
  variants: {
    variant: {
      page: "text-[1.5rem] leading-6 font-normal tracking-tight",
      section: "text-lg leading-6 font-medium tracking-tight",
      empty: "text-base leading-5 font-medium tracking-tight text-balance",
    },
  },
});

const descriptionVariants = cva("text-sm font-normal text-pretty", {
  variants: {
    variant: {
      page: "text-foreground/76 leading-normal",
      section: "text-foreground/76 leading-normal",
      empty: "text-muted-foreground leading-normal",
    },
  },
});

const actionsVariants = cva("flex flex-wrap items-center gap-2", {
  variants: {
    variant: {
      page: "shrink-0",
      section: "shrink-0",
      empty: "justify-center",
    },
  },
});

const defaultTag = {
  page: "h1",
  section: "h2",
  empty: "p",
} as const;

type TitleProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  media?: React.ReactNode;
  variant?: TitleVariant;
  as?: "h1" | "h2" | "h3" | "h4" | "p";
  className?: string;
  dataTestId?: string;
  dataEcho?: string;
};

function Title({
  title,
  description,
  actions,
  media,
  variant = "section",
  as,
  className,
  dataTestId,
  dataEcho,
}: TitleProps) {
  const Heading = (as ?? defaultTag[variant]) as React.ElementType;

  return (
    <div
      data-slot="title"
      data-variant={variant}
      data-testid={dataTestId}
      data-echo={dataEcho}
      className={cn(rootVariants({ variant }), className)}
    >
      <div className={groupVariants({ variant })}>
        {media ? (
          <div data-slot="title-media" className="mb-1.5 flex shrink-0">
            {media}
          </div>
        ) : null}
        <Heading
          data-slot="title-heading"
          className={headingVariants({ variant })}
        >
          {title}
        </Heading>
        {description ? (
          <p
            data-slot="title-description"
            className={descriptionVariants({ variant })}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div data-slot="title-actions" className={actionsVariants({ variant })}>
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export { Title };
export type { TitleProps, TitleVariant };
