import type {
  BusinessUsageRightType,
  OwnershipType,
  UsageRight,
} from "@/merope/onboarding/campaign-basics/types";
import type { BasicsData } from "@/merope/onboarding/flows/types";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  ContentOwnershipType,
  BusinessUsageRightType as GqlBusinessUsageRightType,
  UsageDurationType,
} from "@/gql/enums";
import {
  DURATION_OPTIONS,
  OWNERSHIP_OPTIONS,
  PAID_ADS_HINT,
  USAGE_RIGHTS_OPTIONS,
} from "@/merope/onboarding/campaign-basics/constants";
import { ContentUsageCard } from "@/merope/onboarding/campaign-basics/content-usage/content-usage-card";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Checkbox,
  cn,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Label,
  useMediaQuery,
  VeelCustomAnimation,
} from "@gc/ui";

interface UsageRightsProps {
  value: BasicsData["usageRight"];
  onChange: (value: UsageRight) => void;
}

export const UsageRightsSection = ({ value, onChange }: UsageRightsProps) => {
  const current: UsageRight = {
    id: value?.id,
    contentOwnershipType:
      value?.contentOwnershipType ?? ContentOwnershipType.NONE,
    businessUsageRightType:
      value?.businessUsageRightType ?? GqlBusinessUsageRightType.NONE,
    businessUsageRightTypes: value?.businessUsageRightTypes ?? [],
    usageDurationType: value?.usageDurationType ?? UsageDurationType.NONE,
  };

  const handleOwnershipChange = (ownership: OwnershipType) => {
    onChange({
      ...current,
      contentOwnershipType: ownership,
      businessUsageRightType: GqlBusinessUsageRightType.NONE,
      businessUsageRightTypes: [],
      usageDurationType: UsageDurationType.NONE,
    });
  };

  const handleDurationChange = (duration: UsageRight["usageDurationType"]) => {
    onChange({ ...current, usageDurationType: duration });
  };

  const toggleBusinessUsageRight = (rightValue: BusinessUsageRightType) => {
    const next = current.businessUsageRightTypes.includes(rightValue)
      ? current.businessUsageRightTypes.filter((item) => item !== rightValue)
      : [...current.businessUsageRightTypes, rightValue];

    onChange({
      ...current,
      businessUsageRightTypes: next,
      businessUsageRightType: next[0] ?? GqlBusinessUsageRightType.NONE,
    });
  };

  const { businessUsageRightTypes, contentOwnershipType, usageDurationType } =
    current;

  return (
    <div className="space-y-6">
      <VeelCustomAnimation
        variant="fade-in"
        direction="from-bottom"
        custom={0.1}
      >
        <div>
          <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
            {OWNERSHIP_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = contentOwnershipType === option.value;
              return (
                <Card
                  key={option.value}
                  className={cn(
                    "group w-full cursor-pointer transition-all duration-300 hover:shadow-md",
                    {
                      "shadow-md": isSelected,
                    },
                  )}
                  onClick={() =>
                    handleOwnershipChange(
                      isSelected ? ContentOwnershipType.NONE : option.value,
                    )
                  }
                >
                  <CardContent>
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "rounded-full p-3 transition-colors",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <h5
                          className={cn(
                            "mb-2 font-semibold transition-colors",
                            isSelected && "text-primary",
                          )}
                        >
                          {option.title}
                        </h5>
                        <p className="text-muted-foreground text-sm">
                          {option.description}
                        </p>
                      </div>
                      <div
                        className={cn(
                          "h-5 w-5 rounded-full border-2 transition-all",
                          {
                            "border-primary bg-primary": isSelected,
                            "border-gray-300": !isSelected,
                          },
                        )}
                      >
                        {isSelected && (
                          <div className="flex h-full w-full items-center justify-center">
                            <div className="h-2 w-2 rounded-full bg-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </VeelCustomAnimation>

      {contentOwnershipType !== ContentOwnershipType.NONE && (
        <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
          <VeelCustomAnimation
            variant="fade-in"
            direction="from-bottom"
            custom={0.2}
          >
            <Card>
              <CardContent>
                <div>
                  <h4 className="mb-2 font-semibold">Business Usage Rights</h4>
                  <p className="text-muted-foreground mb-4 text-sm">
                    Outline how your business will be using the content
                  </p>
                  <div
                    data-testid="usage-rights-checkbox-group"
                    data-echo="usage-rights-checkbox-group"
                    className="space-y-2"
                  >
                    {USAGE_RIGHTS_OPTIONS.map((option) => {
                      const isChecked = businessUsageRightTypes.includes(
                        option.id,
                      );
                      return (
                        <div
                          key={option.id}
                          className="hover:bg-secondary/50 flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors"
                          onClick={() => toggleBusinessUsageRight(option.id)}
                        >
                          <Checkbox
                            checked={isChecked}
                            id={`usage-right-${option.id}`}
                            dataTestId={`usage-right-${option.id}`}
                            dataEcho={`usage-right-${option.id}`}
                            className="pointer-events-none"
                          />
                          <Label className="flex-1 cursor-pointer text-sm font-normal">
                            {option.label}
                          </Label>
                        </div>
                      );
                    })}
                  </div>
                  {businessUsageRightTypes.includes(
                    GqlBusinessUsageRightType.PAID_ADVERTISING,
                  ) && (
                    <p className="text-muted-foreground mt-3 text-xs">
                      {PAID_ADS_HINT}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </VeelCustomAnimation>

          <VeelCustomAnimation
            variant="fade-in"
            direction="from-bottom"
            custom={0.3}
          >
            <Card>
              <CardContent>
                <div>
                  <h4 className="mb-2 font-semibold">Duration</h4>
                  <p className="text-muted-foreground mb-4 text-sm">
                    Define how long businesses get usage license:
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {DURATION_OPTIONS.map((option) => {
                      const isSelected = usageDurationType === option.value;
                      return (
                        <Badge
                          key={option.value}
                          className="cursor-pointer"
                          variant={isSelected ? "default" : "secondary"}
                          onClick={() => handleDurationChange(option.value)}
                        >
                          {option.label}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </VeelCustomAnimation>
        </div>
      )}
    </div>
  );
};

interface UsageRightsDialogProps extends UsageRightsProps {
  trigger?: ReactNode;
}

export const UsageRightsDialog = ({
  value,
  onChange,
  trigger,
}: UsageRightsDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const isMobileOrTablet = useMediaQuery("(max-width: 1023px)", {
    defaultValue: false,
    initializeWithValue: true,
  });

  const contentSection = (
    <div className="px-1 py-4 pr-4">
      <UsageRightsSection value={value} onChange={onChange} />
    </div>
  );

  if (isMobileOrTablet) {
    return (
      <>
        <div
          onClick={() => setIsOpen(true)}
          className={trigger ? undefined : "mt-4"}
        >
          {trigger ?? <ContentUsageCard usageRight={value} />}
        </div>
        <Drawer open={isOpen} onOpenChange={setIsOpen}>
          <DrawerContent className="flex max-h-[90vh] flex-col backdrop-blur-2xl">
            <DrawerHeader>
              <DrawerTitle className="text-2xl font-semibold">
                Configure Usage and Ownership Rights
              </DrawerTitle>
              <DrawerDescription className="text-base">
                Define content ownership, usage rights, and duration ensuring
                both brand and creator work with full transparency.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 overflow-y-auto px-4">{contentSection}</div>
            <div className="bg-background sticky bottom-0 border-t px-4 py-4">
              <div className="flex justify-end">
                <Button
                  dataTestId="content-usage-rights-done-button"
                  data-echo="content-usage-rights-done-button"
                  onClick={() => setIsOpen(false)}
                >
                  Done
                </Button>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        dataTestId="content-usage-rights-dialog-trigger"
        data-echo="content-usage-rights-dialog-trigger"
        asChild
      >
        <div onClick={() => setIsOpen(true)}>
          {trigger ?? <ContentUsageCard usageRight={value} />}
        </div>
      </DialogTrigger>
      <DialogContent
        closeButtonPlacement="inside"
        className="max-h-[90svh] overflow-y-auto sm:min-w-md lg:min-w-6xl"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Configure Usage and Ownership Rights
          </DialogTitle>
        </DialogHeader>
        {contentSection}
        <DialogFooter className="mt-4">
          <Button
            dataTestId="content-usage-rights-done-button"
            data-echo="content-usage-rights-done-button"
            onClick={() => setIsOpen(false)}
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
