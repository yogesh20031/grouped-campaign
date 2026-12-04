"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { urlPromotionSchema } from "@gc/shared";
import type { PromotionDetails } from "@gc/shared";
import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogTrigger,
  Textarea,
  useMorphingDialog,
} from "@gc/ui";

import { normalizeUrl } from "@/helpers/normalizeUrl";

type UrlPromotionKind = "physical-product" | "online-service";

type UrlPromotionModalProps = {
  kind: UrlPromotionKind;
  trigger: ReactNode;
  value: PromotionDetails | null;
  onChange: (value: PromotionDetails) => void;
};

type FieldErrors = Partial<Record<keyof PromotionDetails, string>>;

// Merope's PhysicalProductPromotionModal and OnlineServicePromotionModal differ only in copy and field order.
const COPY = {
  "physical-product": {
    title: "Physical Product Promotion",
    description: "Add a product URL for a personalized campaign content.",
    descriptionLabel: "Product Name",
    descriptionPlaceholder: "Enter product name",
    urlLabel: "Product URL",
    urlPlaceholder: "https://example.com/product",
    descriptionFirst: true,
  },
  "online-service": {
    title: "Online Service Promotion",
    description:
      "Promote your app and drive traffic by providing your service URL and description.",
    descriptionLabel: "Service Description (Optional)",
    descriptionPlaceholder: "Describe your online service or app...",
    urlLabel: "Service URL",
    urlPlaceholder: "https://example.com/app",
    descriptionFirst: false,
  },
} as const;

const DIALOG_VARIANTS = {
  initial: { opacity: 0, scale: 0.8, y: 100 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.8, y: 100 },
};

export function UrlPromotionModal({ kind, trigger, value, onChange }: UrlPromotionModalProps) {
  const copy = COPY[kind];
  return (
    <MorphingDialog>
      <MorphingDialogTrigger className="block w-full text-left">{trigger}</MorphingDialogTrigger>
      <MorphingDialogContainer>
        <MorphingDialogContent className="relative mx-3 max-h-[90vh] w-[calc(100vw-1.5rem)] min-w-0 overflow-hidden rounded-xl shadow-xl sm:mx-0 sm:w-full sm:max-w-xl sm:rounded-2xl">
          <MorphingDialogDescription
            disableLayoutAnimation
            variants={DIALOG_VARIANTS}
            className="p-4 sm:p-6"
          >
            <MorphingDialogClose />
            <div className="mb-6">
              <h2 className="mb-2 text-2xl font-semibold">{copy.title}</h2>
              <p className="text-muted-foreground">{copy.description}</p>
            </div>
            <UrlPromotionForm kind={kind} value={value} onChange={onChange} />
          </MorphingDialogDescription>
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
}

function UrlPromotionForm({ kind, value, onChange }: Omit<UrlPromotionModalProps, "trigger">) {
  const copy = COPY[kind];
  const { setIsOpen } = useMorphingDialog();
  const [productUrl, setProductUrl] = useState(value?.productUrl ?? "");
  const [productDescription, setProductDescription] = useState(value?.productDescription ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = urlPromotionSchema.safeParse({
      productUrl: normalizeUrl(productUrl),
      productDescription,
    });
    if (!parsed.success) {
      setErrors({
        productUrl: parsed.error.issues.find((issue) => issue.path[0] === "productUrl")?.message,
      });
      return;
    }
    onChange(parsed.data);
    setIsOpen(false);
  };

  const urlField = (
    <Field data-invalid={Boolean(errors.productUrl)} dataTestId={`${kind}-url-field`}>
      <FieldLabel htmlFor={`${kind}-url`} dataTestId={`${kind}-url-label`}>
        {copy.urlLabel}
      </FieldLabel>
      <Input
        id={`${kind}-url`}
        dataTestId={`${kind}-url-input`}
        placeholder={copy.urlPlaceholder}
        autoComplete="off"
        value={productUrl}
        aria-invalid={Boolean(errors.productUrl)}
        onChange={(event) => {
          setProductUrl(event.target.value);
          setErrors({});
        }}
        onBlur={() => setProductUrl(normalizeUrl(productUrl))}
      />
      {errors.productUrl && (
        <FieldError dataTestId={`${kind}-url-error`}>{errors.productUrl}</FieldError>
      )}
    </Field>
  );

  const descriptionField = (
    <Field dataTestId={`${kind}-description-field`}>
      <FieldLabel htmlFor={`${kind}-description`} dataTestId={`${kind}-description-label`}>
        {copy.descriptionLabel}
      </FieldLabel>
      <Textarea
        id={`${kind}-description`}
        dataTestId={`${kind}-description-input`}
        placeholder={copy.descriptionPlaceholder}
        rows={4}
        value={productDescription}
        onChange={(event) => setProductDescription(event.target.value)}
      />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup dataTestId={`${kind}-form-group`}>
        {copy.descriptionFirst ? descriptionField : urlField}
        {copy.descriptionFirst ? urlField : descriptionField}
      </FieldGroup>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="submit" dataTestId={`${kind}-save-btn`} className="w-full">
          Save Changes
        </Button>
      </div>
    </form>
  );
}
