import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/utils";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";

import type {
  FacebookProfile,
  TikTokCreatorCaps,
  TikTokRestrictions,
  TikTokSettings,
} from "../CaptionEditor";
import type {
  LinkedPlatform,
  PlatformConfig,
  SocialPlatformId,
} from "../PlatformSelector";
import type { ShareGrouping } from "./resolveShareGrouping";
import type {
  PlatformAccount,
  VideoShareAiCaption,
  VideoShareCollaboratorConfig,
  VideoShareFlow,
  VideoShareSubmitVideo,
  VideoShareVideo,
} from "./types";
import type { ValidationHandle } from "./validation";
import type { FieldError } from "./validation/types";
import type { VideoSharePreviewProfile } from "./VideoSharePreview";
import { Alert, AlertDescription } from "../Alert";
import { Button } from "../Button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../Collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../Dialog";
import {
  AVAILABLE_SOCIAL_PLATFORMS,
  PlatformSelector,
} from "../PlatformSelector";
import { RadioGroup, RadioGroupItem } from "../Radio";
import { ScrollArea } from "../ScrollArea";
import { applyDefaultAccountSelections } from "./applyDefaultAccountSelections";
import {
  carouselVideosOverDuration,
  MAX_CAROUSEL_VIDEO_SEC,
} from "./carouselVideoDuration";
import { resolveShareGrouping } from "./resolveShareGrouping";
import { useVideoShareAiCaption } from "./useVideoShareAiCaption";
import { useVideoShareMultiState } from "./useVideoShareMultiState";
import { ValidationProvider } from "./validation";
import { VideoShareEditorList } from "./VideoShareEditorList";
import { VideoSharePreview } from "./VideoSharePreview";
import { VideoSharePreviewPanel } from "./VideoSharePreviewPanel";
import { VideoShareVideoTabs } from "./VideoShareVideoTabs";

export type {
  VideoShareState,
  VideoShareInstagramState,
  VideoShareFacebookState,
  VideoShareTikTokState,
  VideoShareYouTubeState,
  VideoShareScheduleEntry,
  VideoShareSubmitVideo,
  VideoShareVideo,
  VideoShareContentKind,
  AiCaptionContext,
  AiCaptionPatch,
  VideoShareAiCaption,
  PlatformAccount,
} from "./types";

export type { PlatformPreviewData } from "./VideoSharePreview";

export const MAX_CAROUSEL_ITEMS = 10;

export type VideoShareFacebookConfig = {
  profiles?: FacebookProfile[];
  loadingProfiles?: boolean;
};

export type VideoShareTikTokConfig = {
  capsByAccountId?: Record<string, TikTokCreatorCaps>;
  loadingCaps?: boolean;
  restrictions?: TikTokRestrictions;
  defaults?: Partial<TikTokSettings>;
};

export type VideoShareLinkingState = {
  currentPlatform?: SocialPlatformId;
  isLinking?: boolean;
  onLink?: (platformId: SocialPlatformId) => void;
};

export interface VideoShareProps {
  videos: VideoShareVideo[];
  /** `null` renders no trigger (the dialog is opened by its `open` prop). */
  trigger?: React.ReactNode | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  connectedPlatforms?: LinkedPlatform[];
  availablePlatforms?: PlatformConfig[];
  /** Platform ids that render greyed out and cannot be selected. */
  disabledPlatforms?: string[];
  /** Tooltip shown on a disabled platform. */
  disabledPlatformsReason?: string;
  facebook?: VideoShareFacebookConfig;
  tiktok?: VideoShareTikTokConfig;
  previewProfiles?: Record<string, VideoSharePreviewProfile>;
  platformAccounts?: Record<string, PlatformAccount[]>;
  linking?: VideoShareLinkingState;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit?: (
    videos: VideoShareSubmitVideo[],
    grouping: ShareGrouping,
  ) => Promise<void> | void;
  onPlatformToggle?: (platformId: string) => void;
  aiCaption?: VideoShareAiCaption;
  /** `request-creator` enables creator tag/hashtag fields and hides TikTok settings. */
  flow?: VideoShareFlow;
  collaborator?: VideoShareCollaboratorConfig;
  /** When false, hides the live preview panel. Defaults to true. */
  showPreview?: boolean;
  /** Called whenever share state changes (all videos). */
  onStateChange?: (videos: VideoShareSubmitVideo[]) => void;
  /** Called with the still-selected videos whenever one is removed or restored. */
  onActiveVideosChange?: (videos: VideoShareVideo[]) => void;
  /** Called with the effective carousel-vs-separate grouping whenever it changes. */
  onGroupingChange?: (grouping: ShareGrouping) => void;
  /** When true, renders form content only (no Dialog shell). */
  embedded?: boolean;
  /** When false, hides the selected-video tabs (e.g. campaign preference preconfiguration). */
  showVideoTabs?: boolean;
  platformSelectorDescription?: string;
  /** Rendered at the start of the footer, beside Cancel and Submit. */
  footerNote?: React.ReactNode;
  title?: string;
  description?: string;
  resolveAvailablePlatforms?: (
    items: Pick<VideoShareVideo, "kind">[],
    grouping: "carousel" | "separate",
  ) => { availablePlatforms: PlatformConfig[]; compositionHint?: string };
}

export type VideoShareHandle = {
  validateAndShowErrors: () => FieldError | null;
};

export const VideoShare = forwardRef<VideoShareHandle, VideoShareProps>(
  function VideoShare(
    {
      videos,
      trigger,
      open,
      onOpenChange,
      connectedPlatforms = [],
      availablePlatforms = AVAILABLE_SOCIAL_PLATFORMS,
      disabledPlatforms,
      disabledPlatformsReason,
      facebook,
      tiktok,
      previewProfiles = {},
      platformAccounts = {},
      linking,
      isSubmitting = false,
      submitLabel = "Share",
      onSubmit,
      onPlatformToggle,
      aiCaption,
      flow = "share",
      collaborator,
      showPreview = true,
      onStateChange,
      onActiveVideosChange,
      onGroupingChange,
      embedded = false,
      showVideoTabs = true,
      platformSelectorDescription,
      footerNote,
      title = "Publish to socials",
      description = "Amplify the reach of your videos by publishing them natively to social media platforms and track stats in Veel.",
      resolveAvailablePlatforms,
    },
    ref,
  ) {
    const facebookProfiles = facebook?.profiles ?? [];
    const loadingFacebookProfiles = facebook?.loadingProfiles ?? false;
    const tiktokRestrictions = tiktok?.restrictions;
    const tiktokCapsByAccountId = tiktok?.capsByAccountId;
    const loadingTikTokCaps = tiktok?.loadingCaps ?? false;

    const customizePerVideo = true;
    const [carouselManageOpen, setCarouselManageOpen] = useState(false);
    const [removedVideoIds, setRemovedVideoIds] = useState<string[]>([]);
    const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
    const validationRef = useRef<ValidationHandle>(null);

    const activeVideos = useMemo(
      () => videos.filter((v) => !removedVideoIds.includes(v.videoId)),
      [videos, removedVideoIds],
    );
    const hasMultipleVideos = activeVideos.length > 1;
    const [groupingOverride, setGroupingOverride] =
      useState<ShareGrouping | null>(null);
    const isCarousel =
      hasMultipleVideos &&
      (groupingOverride ?? resolveShareGrouping(activeVideos)) === "carousel";
    const carouselLimitExceeded =
      isCarousel && activeVideos.length > MAX_CAROUSEL_ITEMS;
    const carouselVideosTooLong = useMemo(
      () => (isCarousel ? carouselVideosOverDuration(activeVideos) : []),
      [isCarousel, activeVideos],
    );
    const carouselDurationExceeded = carouselVideosTooLong.length > 0;

    const { activeVideoId, activeState, states, actions, selectors } =
      useVideoShareMultiState(activeVideos, {
        tiktokDefaults: tiktok?.defaults,
        sharedMode: !customizePerVideo || isCarousel,
      });

    useEffect(() => {
      if (!onStateChange) return;
      onStateChange(selectors.buildSubmitVideos());
    }, [states, onStateChange]);

    useEffect(() => {
      onActiveVideosChange?.(activeVideos);
    }, [activeVideos, onActiveVideosChange]);

    useEffect(() => {
      onGroupingChange?.(isCarousel ? "carousel" : "separate");
    }, [isCarousel, onGroupingChange]);

    const tiktokValidationContext = useMemo(
      () => ({
        capsByAccountId: tiktokCapsByAccountId ?? {},
        videoDurations: Object.fromEntries(
          activeVideos.map((video) => [video.videoId, video.durationSec]),
        ),
      }),
      [tiktokCapsByAccountId, activeVideos],
    );

    const activeVideoDuration =
      activeVideos.find((video) => video.videoId === activeVideoId)
        ?.durationSec ?? null;

    const activeContentIsImage =
      (activeVideos.find((video) => video.videoId === activeVideoId)?.kind ??
        "video") === "image";

    const activeItem = activeVideos.find((v) => v.videoId === activeVideoId);
    const platformComposition = resolveAvailablePlatforms
      ? resolveAvailablePlatforms(
          isCarousel ? activeVideos : activeItem ? [activeItem] : [],
          isCarousel ? "carousel" : "separate",
        )
      : { availablePlatforms, compositionHint: platformSelectorDescription };

    const effectiveAvailablePlatforms = platformComposition.availablePlatforms;
    const effectiveCompositionHint = platformComposition.compositionHint;

    const handleRemoveVideo = (videoId: string) => {
      setRemovedVideoIds((prev) =>
        prev.includes(videoId) ? prev : [...prev, videoId],
      );
      if (previewVideoId === videoId) setPreviewVideoId(null);
    };

    useEffect(() => {
      if (open === false) {
        setCarouselManageOpen(false);
        setGroupingOverride(null);
        setRemovedVideoIds([]);
        setPreviewVideoId(null);
        setHasAttemptedSubmit(false);
        actions.reset(videos);
      }
    }, [open]);

    const { handlerFor: aiHandlerFor, isGeneratingFor } =
      useVideoShareAiCaption({
        aiCaption,
        activeVideoId,
        activeState,
        actions,
        open,
      });

    const [previewPanelOpen, setPreviewPanelOpen] = useState(true);
    const [previewPlatformId, setPreviewPlatformId] = useState<string | null>(
      null,
    );
    const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);

    const effectivePreviewPlatformId =
      previewPlatformId &&
      activeState.selectedPlatforms.includes(previewPlatformId)
        ? previewPlatformId
        : (activeState.selectedPlatforms[0] ?? null);

    const showPreviewVideoPager = hasMultipleVideos && !customizePerVideo;
    const previewVideo = showPreviewVideoPager
      ? (activeVideos.find((video) => video.videoId === previewVideoId) ??
        activeVideos[0])
      : (activeVideos.find((video) => video.videoId === activeVideoId) ??
        activeVideos[0]);

    const unlinkedPlatforms = effectiveAvailablePlatforms.filter(
      (platform) =>
        !connectedPlatforms.some((cp) => cp.platform === platform.id),
    );

    const getPlatform = (platformId: string) =>
      effectiveAvailablePlatforms.find(
        (platform) => platform.id === platformId,
      );

    const getConnectedAccount = (platformId: string) =>
      connectedPlatforms.find((platform) => platform.platform === platformId);

    const getPreviewProfile = (platformId: string) => {
      if (platformId === "FACEBOOK") {
        const selectedProfile = facebookProfiles.find((profile) =>
          activeState.facebook.profileIds.includes(profile.id),
        );

        if (selectedProfile) {
          return {
            displayName: selectedProfile.name,
            avatar: selectedProfile.avatar,
          };
        }
      }

      const accountLinkIds =
        platformId === "INSTAGRAM"
          ? activeState.instagram.linkIds
          : platformId === "TIKTOK"
            ? activeState.tiktok.linkIds
            : platformId === "YOUTUBE"
              ? activeState.youtube.linkIds
              : [];

      if (accountLinkIds.length > 0) {
        const accounts = platformAccounts[platformId] ?? [];
        const selectedAccount = accounts.find((account) =>
          accountLinkIds.includes(account.linkId),
        );

        if (selectedAccount) {
          return {
            userName: selectedAccount.userName,
            avatar: selectedAccount.avatarUrl,
          };
        }
      }

      return previewProfiles[platformId];
    };

    const handleToggle = (platformId: string) => {
      actions.togglePlatform(platformId);
      onPlatformToggle?.(platformId);
    };

    const buildActiveSnapshot = useCallback(() => {
      const snapshot = selectors.statesSnapshot();
      return Object.fromEntries(
        activeVideos.flatMap((v) => {
          const s = snapshot[v.videoId];
          if (!s) return [];
          return [
            [
              v.videoId,
              applyDefaultAccountSelections(
                s,
                platformAccounts,
                facebookProfiles,
              ),
            ],
          ];
        }),
      );
    }, [activeVideos, facebookProfiles, platformAccounts, selectors]);

    const validateAndShowErrors = useCallback((): FieldError | null => {
      setHasAttemptedSubmit(true);
      if (isCarousel && activeVideos.length > MAX_CAROUSEL_ITEMS) {
        return {
          videoId: activeVideos[0]?.videoId ?? "",
          platformId: "INSTAGRAM",
          fieldKey: "carouselLimit",
          message: `A carousel can include at most ${MAX_CAROUSEL_ITEMS} items.`,
        };
      }
      if (isCarousel && carouselDurationExceeded) {
        return {
          videoId:
            carouselVideosTooLong[0]?.videoId ?? activeVideos[0]?.videoId ?? "",
          platformId: "INSTAGRAM",
          fieldKey: "carouselVideoDuration",
          message: `Carousel videos must be ${MAX_CAROUSEL_VIDEO_SEC} seconds or shorter.`,
        };
      }
      const firstError =
        validationRef.current?.validate(buildActiveSnapshot(), {
          flow,
          collaboratorMode: collaborator?.mode,
          tiktokContext: tiktokValidationContext,
        }) ?? null;
      if (firstError) {
        if (firstError.videoId !== activeVideoId) {
          actions.setActiveVideoId(firstError.videoId);
        }
        actions.setPlatformEditorOpen(
          firstError.videoId,
          firstError.platformId,
          true,
        );
        requestAnimationFrame(() => {
          validationRef.current?.focus(firstError);
        });
      }
      return firstError;
    }, [
      activeVideoId,
      actions,
      activeVideos,
      buildActiveSnapshot,
      carouselDurationExceeded,
      carouselVideosTooLong,
      collaborator?.mode,
      flow,
      isCarousel,
      tiktokValidationContext,
    ]);

    useImperativeHandle(ref, () => ({ validateAndShowErrors }), [
      validateAndShowErrors,
    ]);

    const handleSubmit = async () => {
      if (!onSubmit) return;
      const firstError = validateAndShowErrors();
      if (firstError) return;
      const submitVideos = selectors.buildSubmitVideos().map((video) => ({
        ...video,
        state: applyDefaultAccountSelections(
          video.state,
          platformAccounts,
          facebookProfiles,
        ),
      }));
      await onSubmit(submitVideos, isCarousel ? "carousel" : "separate");
      actions.reset(activeVideos);
    };

    const renderPreview = (platformId: string) => {
      const carouselItems = isCarousel
        ? activeVideos.map((v) => ({ thumbnailUrl: v.thumbnailUrl }))
        : undefined;
      const shared = {
        platform: getPlatform(platformId),
        account: getConnectedAccount(platformId),
        profile: getPreviewProfile(platformId),
        thumbnailUrl: previewVideo?.thumbnailUrl,
        carouselItems,
      };

      switch (platformId) {
        case "INSTAGRAM":
          return (
            <VideoSharePreview
              {...shared}
              platformId="INSTAGRAM"
              contentFormat={activeState.instagram.contentFormat}
              caption={activeState.instagram.caption}
              shareAsPost={activeState.instagram.shareAsPost}
            />
          );
        case "FACEBOOK":
          return (
            <VideoSharePreview
              {...shared}
              platformId="FACEBOOK"
              contentFormat={activeState.facebook.contentFormat}
              caption={activeState.facebook.caption}
            />
          );
        case "TIKTOK":
          return (
            <VideoSharePreview
              {...shared}
              platformId="TIKTOK"
              caption={activeState.tiktok.caption}
            />
          );
        case "YOUTUBE":
          return (
            <VideoSharePreview
              {...shared}
              platformId="YOUTUBE"
              title={activeState.youtube.title}
              description={activeState.youtube.description}
            />
          );
        default:
          return null;
      }
    };

    const dialogMaxWidth =
      showPreview && effectivePreviewPlatformId
        ? "sm:max-w-6xl"
        : "sm:max-w-3xl";

    const shareBody = (
      <ValidationProvider
        ref={validationRef}
        activeVideoId={activeVideoId}
        states={selectors.statesSnapshot()}
        hasAttemptedSubmit={hasAttemptedSubmit}
        flow={flow}
        collaboratorMode={collaborator?.mode}
        tiktokContext={tiktokValidationContext}
      >
        <div
          className={cn(
            "flex min-h-0 flex-1 gap-4 p-6",
            embedded && "gap-2 p-0",
          )}
        >
          <ScrollArea className="min-w-0 flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className={cn(
                "flex min-h-0 flex-col p-0.5 pr-2",
                embedded ? "gap-0 p-0" : "gap-6",
              )}
            >
              {!embedded && (
                <DialogHeader>
                  <DialogTitle className="text-left">{title}</DialogTitle>
                  <DialogDescription className="text-left">
                    {description}
                  </DialogDescription>
                </DialogHeader>
              )}

              {showVideoTabs && hasMultipleVideos && (
                <div className="flex flex-col gap-2">
                  <RadioGroup
                    dataTestId="video-share-grouping"
                    value={isCarousel ? "carousel" : "separate"}
                    onValueChange={(v) =>
                      setGroupingOverride(
                        v === "carousel" ? "carousel" : "separate",
                      )
                    }
                    className="flex flex-row gap-4"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem
                        dataTestId="video-share-grouping-separate"
                        value="separate"
                        id="video-share-grouping-separate"
                      />
                      <label
                        htmlFor="video-share-grouping-separate"
                        className="cursor-pointer text-sm"
                      >
                        Post each separately
                      </label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem
                        dataTestId="video-share-grouping-carousel"
                        value="carousel"
                        id="video-share-grouping-carousel"
                      />
                      <label
                        htmlFor="video-share-grouping-carousel"
                        className="cursor-pointer text-sm"
                      >
                        Post all as one carousel
                      </label>
                    </div>
                  </RadioGroup>

                  {isCarousel ? (
                    <Collapsible
                      open={
                        carouselManageOpen ||
                        carouselLimitExceeded ||
                        carouselDurationExceeded
                      }
                      onOpenChange={setCarouselManageOpen}
                      className="flex flex-col gap-2"
                    >
                      <Alert
                        variant={
                          carouselLimitExceeded || carouselDurationExceeded
                            ? "destructive"
                            : "info"
                        }
                      >
                        <AlertDescription className="w-full">
                          <div className="flex w-full items-center justify-between gap-3">
                            <span>
                              {carouselLimitExceeded
                                ? `A carousel can include at most ${MAX_CAROUSEL_ITEMS} items — remove ${
                                    activeVideos.length - MAX_CAROUSEL_ITEMS
                                  } to continue.`
                                : carouselDurationExceeded
                                  ? `${carouselVideosTooLong.length} video${
                                      carouselVideosTooLong.length > 1
                                        ? "s"
                                        : ""
                                    } exceed the ${MAX_CAROUSEL_VIDEO_SEC}s carousel limit — trim or remove to continue.`
                                  : `${activeVideos.length} items · posting as one carousel`}
                            </span>
                            <CollapsibleTrigger
                              dataTestId="video-share-carousel-manage"
                              className="group flex shrink-0 cursor-pointer items-center gap-1 rounded font-medium transition-opacity outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-current/40 focus-visible:ring-offset-1"
                            >
                              Manage items
                              <HugeiconsIcon
                                icon={ArrowDown01Icon}
                                size={16}
                                className="transition-transform duration-200 ease-out group-data-[state=open]:rotate-180"
                              />
                            </CollapsibleTrigger>
                          </div>
                        </AlertDescription>
                      </Alert>
                      <CollapsibleContent dataTestId="video-share-carousel-items">
                        <VideoShareVideoTabs
                          videos={activeVideos}
                          activeVideoId={activeVideoId}
                          onSelectVideo={actions.setActiveVideoId}
                          onRemoveVideo={handleRemoveVideo}
                        />
                      </CollapsibleContent>
                    </Collapsible>
                  ) : null}
                </div>
              )}

              <AnimatePresence initial={false}>
                {showVideoTabs &&
                  !isCarousel &&
                  (!hasMultipleVideos || customizePerVideo) &&
                  activeVideos.length > 0 && (
                    <motion.div
                      key="video-share-tabs"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    >
                      <VideoShareVideoTabs
                        videos={activeVideos}
                        activeVideoId={activeVideoId}
                        onSelectVideo={actions.setActiveVideoId}
                        onRemoveVideo={
                          hasMultipleVideos ? handleRemoveVideo : undefined
                        }
                      />
                    </motion.div>
                  )}
              </AnimatePresence>

              {!carouselLimitExceeded && (
                <div className={cn(embedded && "pt-0.5")}>
                  <PlatformSelector
                    connectedPlatforms={connectedPlatforms}
                    selectedPlatforms={activeState.selectedPlatforms}
                    unlinkedPlatforms={unlinkedPlatforms}
                    availablePlatforms={effectiveAvailablePlatforms}
                    disabledPlatforms={disabledPlatforms}
                    disabledReason={disabledPlatformsReason}
                    currentPlatform={linking?.currentPlatform}
                    isLinkingSocialMedia={linking?.isLinking ?? false}
                    onPlatformToggle={handleToggle}
                    onLinkPlatform={(id) => linking?.onLink?.(id)}
                    compact={embedded}
                    description={effectiveCompositionHint}
                    iconOnly
                  />
                </div>
              )}

              <div className={cn(embedded && "mt-5")}>
                <VideoShareEditorList
                  activeVideoId={activeVideoId}
                  activeState={activeState}
                  actions={actions}
                  selectors={selectors}
                  facebookProfiles={facebookProfiles}
                  loadingFacebookProfiles={loadingFacebookProfiles}
                  platformAccounts={platformAccounts}
                  tiktokRestrictions={tiktokRestrictions}
                  tiktokCapsByAccountId={tiktokCapsByAccountId}
                  loadingTikTokCaps={loadingTikTokCaps}
                  videoDurationSec={activeVideoDuration}
                  aiHandlerFor={aiHandlerFor}
                  isGeneratingFor={isGeneratingFor}
                  flow={flow}
                  collaborator={collaborator}
                  isCarousel={isCarousel}
                  isImageContent={activeContentIsImage}
                />
              </div>
            </motion.div>
          </ScrollArea>
          {showPreview && (
            <VideoSharePreviewPanel
              open={previewPanelOpen}
              onOpenChange={setPreviewPanelOpen}
              platformIds={activeState.selectedPlatforms}
              selectedPlatformId={effectivePreviewPlatformId}
              onSelectedPlatformChange={setPreviewPlatformId}
              availablePlatforms={availablePlatforms}
              renderPreview={renderPreview}
              previewVideos={
                showPreviewVideoPager && !isCarousel ? activeVideos : undefined
              }
              previewVideoId={previewVideo?.videoId}
              onPreviewVideoChange={setPreviewVideoId}
            />
          )}
        </div>
        {onSubmit && !embedded && (
          <DialogFooter className="px-6 pb-4 sm:items-center">
            {footerNote && (
              <div className="min-w-0 sm:mr-auto">{footerNote}</div>
            )}
            <Button
              variant="secondary"
              onClick={() => onOpenChange?.(false)}
              dataTestId="video-share-cancel"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              dataTestId="video-share-submit"
              disabled={
                !selectors.allVideosHavePlatforms() ||
                isSubmitting ||
                carouselLimitExceeded
              }
              loading={isSubmitting}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        )}
      </ValidationProvider>
    );

    if (embedded) {
      return shareBody;
    }

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {trigger === null ? null : trigger !== undefined ? (
          <DialogTrigger dataTestId="custom-dialog-trigger" asChild>
            {trigger}
          </DialogTrigger>
        ) : (
          <DialogTrigger dataTestId="default-dialog-trigger" asChild>
            <Button size="lg" dataTestId="open-dialog">
              Open dialog
            </Button>
          </DialogTrigger>
        )}
        <DialogContent
          showCloseButton={false}
          data-testid="dialog-content"
          className={cn(
            "flex max-h-[92vh] flex-col overflow-hidden p-0! transition-[max-width] duration-500 ease-out",
            dialogMaxWidth,
          )}
        >
          {shareBody}
        </DialogContent>
      </Dialog>
    );
  },
);
