import { AnimatePresence, motion } from "motion/react";

import type {
  FacebookProfile,
  TikTokCreatorCaps,
  TikTokRestrictions,
} from "../CaptionEditor";
import type {
  PlatformAccount,
  VideoShareCollaboratorConfig,
  VideoShareFlow,
} from "./types";
import type {
  VideoShareActions,
  VideoShareActiveState,
  VideoShareSelectors,
} from "./useVideoShareMultiState";
import {
  CollaboratorRequestField,
  FacebookCaptionEditor,
  HashtagMentionFields,
  InstagramCaptionEditor,
  TikTokCaptionEditor,
  YouTubeCaptionEditor,
} from "../CaptionEditor";
import { COLLABORATOR_PLATFORMS } from "./types";

export interface VideoShareEditorListProps {
  activeVideoId: string;
  activeState: VideoShareActiveState;
  actions: VideoShareActions;
  selectors: VideoShareSelectors;
  facebookProfiles: FacebookProfile[];
  loadingFacebookProfiles: boolean;
  platformAccounts?: Record<string, PlatformAccount[]>;
  tiktokRestrictions?: TikTokRestrictions;
  tiktokCapsByAccountId?: Record<string, TikTokCreatorCaps>;
  loadingTikTokCaps?: boolean;
  videoDurationSec?: number | null;
  aiHandlerFor: (platformId: string) => (() => void) | undefined;
  isGeneratingFor: (platformId: string) => boolean;
  /** When `request-creator`, shows creator tag/hashtag fields and hides TikTok settings. */
  flow?: VideoShareFlow;
  collaborator?: VideoShareCollaboratorConfig;
  /** Multiple items posted as one carousel — hides the Reel/Post/Story picker. */
  isCarousel?: boolean;
  /** Active content is an image — offers Post/Story instead of Reel. */
  isImageContent?: boolean;
}

export const VideoShareEditorList = ({
  activeVideoId,
  activeState,
  actions,
  selectors,
  facebookProfiles,
  loadingFacebookProfiles,
  platformAccounts = {},
  tiktokRestrictions,
  tiktokCapsByAccountId,
  loadingTikTokCaps = false,
  videoDurationSec,
  aiHandlerFor,
  isGeneratingFor,
  flow = "share",
  collaborator,
  isCarousel = false,
  isImageContent = false,
}: VideoShareEditorListProps) => {
  if (activeState.selectedPlatforms.length === 0) return null;

  const isRequestCreator = flow === "request-creator";

  const scheduleForPlatform = (platformId: string) => ({
    ...actions.scheduleFor(platformId),
    mode: isRequestCreator ? ("request-creator" as const) : ("share" as const),
    platformId: platformId as import("../videoShare/validation").PlatformId,
  });

  const collaboratorPlatforms =
    collaborator?.platforms ?? COLLABORATOR_PLATFORMS;

  const collaboratorField = (platformId: string) => {
    if (!collaborator || !collaboratorPlatforms.includes(platformId)) {
      return null;
    }
    const state = activeState.collaborators[platformId];
    return (
      <CollaboratorRequestField
        mode={collaborator.mode}
        platformId={platformId}
        enabled={state?.enabled ?? false}
        identifiers={state?.identifiers ?? []}
        onEnabledChange={(enabled) =>
          actions.setCollaboratorEnabled(platformId, enabled)
        }
        onIdentifiersChange={(identifiers) =>
          actions.setCollaboratorIdentifiers(platformId, identifiers)
        }
        accounts={
          collaborator.mode === "accounts"
            ? collaborator.accounts[platformId]
            : undefined
        }
        defaultIdentifier={
          collaborator.mode === "handle"
            ? collaborator.defaultIdentifier?.(platformId)
            : undefined
        }
        onRequestConnect={
          collaborator.mode === "accounts"
            ? collaborator.onRequestConnect
            : undefined
        }
        dataTestId={`collaborator-request-${platformId.toLowerCase()}`}
      />
    );
  };

  const creatorTagFields = (platformId: string) =>
    isRequestCreator ? (
      <HashtagMentionFields
        mentions={activeState.platformMentions[platformId] ?? []}
        hashtags={activeState.platformHashtags[platformId] ?? []}
        onAddMention={(mention) =>
          actions.addPlatformMention(platformId, mention)
        }
        onRemoveMention={(mention) =>
          actions.removePlatformMention(platformId, mention)
        }
        onAddHashtag={(tag) => actions.addPlatformHashtag(platformId, tag)}
        onRemoveHashtag={(tag) =>
          actions.removePlatformHashtag(platformId, tag)
        }
      />
    ) : null;

  const editorFooter = (platformId: string) => {
    const tagFields = creatorTagFields(platformId);
    if (!tagFields) return undefined;
    return <div className="space-y-4">{tagFields}</div>;
  };

  const editorAfterCaption = (platformId: string) => {
    const collaboratorBlock = collaboratorField(platformId);
    if (!collaboratorBlock) return undefined;
    return <div className="space-y-4">{collaboratorBlock}</div>;
  };

  const renderEditor = (platformId: string) => {
    const open = selectors.isEditorOpen(platformId);
    const onOpenChange = (nextOpen: boolean) =>
      actions.setPlatformEditorOpen(activeVideoId, platformId, nextOpen);
    const footer = editorFooter(platformId);
    const afterCaption = editorAfterCaption(platformId);

    switch (platformId) {
      case "INSTAGRAM":
        return (
          <InstagramCaptionEditor
            contentFormat={activeState.instagram.contentFormat}
            caption={activeState.instagram.caption}
            onFormatChange={actions.setInstagramContentFormat}
            onCaptionChange={actions.setInstagramCaption}
            shareAsPost={activeState.instagram.shareAsPost}
            onShareAsPostChange={actions.setInstagramShareAsPost}
            hideFormatOptions={isCarousel}
            isImageContent={isImageContent}
            schedule={scheduleForPlatform("INSTAGRAM")}
            accounts={platformAccounts.INSTAGRAM}
            selectedLinkIds={activeState.instagram.linkIds}
            onLinkIdsChange={actions.setInstagramLinkIds}
            open={open}
            onOpenChange={onOpenChange}
            onGenerate={aiHandlerFor("INSTAGRAM")}
            isGenerating={isGeneratingFor("INSTAGRAM")}
            afterCaption={afterCaption}
            footer={footer}
          />
        );
      case "FACEBOOK":
        return (
          <FacebookCaptionEditor
            contentFormat={activeState.facebook.contentFormat}
            caption={activeState.facebook.caption}
            title={activeState.facebook.title}
            onFormatChange={actions.setFacebookContentFormat}
            onCaptionChange={actions.setFacebookCaption}
            onTitleChange={actions.setFacebookTitle}
            hideFormatOptions={isCarousel}
            isImageContent={isImageContent}
            profiles={isRequestCreator ? [] : facebookProfiles}
            loadingProfiles={isRequestCreator ? false : loadingFacebookProfiles}
            selectedProfileIds={activeState.facebook.profileIds}
            onProfileIdsChange={actions.setFacebookProfileIds}
            schedule={scheduleForPlatform("FACEBOOK")}
            open={open}
            onOpenChange={onOpenChange}
            onGenerate={aiHandlerFor("FACEBOOK")}
            isGenerating={isGeneratingFor("FACEBOOK")}
            afterCaption={afterCaption}
            footer={footer}
          />
        );
      case "TIKTOK":
        return (
          <TikTokCaptionEditor
            caption={activeState.tiktok.caption}
            onCaptionChange={actions.setTikTokCaption}
            settings={activeState.tiktok.settings}
            perAccountSettings={activeState.tiktok.perAccountSettings}
            onPerAccountSettingsChange={actions.setTikTokPerAccountSettings}
            restrictions={tiktokRestrictions}
            capsByAccountId={tiktokCapsByAccountId}
            loadingCaps={loadingTikTokCaps}
            videoDurationSec={videoDurationSec}
            onPrivacyLevelChange={actions.setTikTokPrivacyLevel}
            onAllowCommentChange={actions.setTikTokAllowComment}
            onAllowDuetChange={actions.setTikTokAllowDuet}
            onAllowStitchChange={actions.setTikTokAllowStitch}
            onCommercialContentEnabledChange={
              actions.setTikTokCommercialContentEnabled
            }
            onCommercialContentTypeChange={
              actions.setTikTokCommercialContentType
            }
            showPlatformSharingOptions={!isRequestCreator}
            schedule={scheduleForPlatform("TIKTOK")}
            accounts={platformAccounts.TIKTOK}
            selectedLinkIds={activeState.tiktok.linkIds}
            onLinkIdsChange={actions.setTikTokLinkIds}
            open={open}
            onOpenChange={onOpenChange}
            onGenerate={aiHandlerFor("TIKTOK")}
            isGenerating={isGeneratingFor("TIKTOK")}
            footer={footer}
          />
        );
      case "YOUTUBE":
        return (
          <YouTubeCaptionEditor
            title={activeState.youtube.title}
            description={activeState.youtube.description}
            privacyLevel={activeState.youtube.privacyLevel}
            onTitleChange={actions.setYouTubeTitle}
            onDescriptionChange={actions.setYouTubeDescription}
            onPrivacyLevelChange={actions.setYouTubePrivacyLevel}
            schedule={scheduleForPlatform("YOUTUBE")}
            accounts={platformAccounts.YOUTUBE}
            selectedLinkIds={activeState.youtube.linkIds}
            onLinkIdsChange={actions.setYouTubeLinkIds}
            open={open}
            onOpenChange={onOpenChange}
            onGenerate={aiHandlerFor("YOUTUBE")}
            isGenerating={isGeneratingFor("YOUTUBE")}
            footer={footer}
          />
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.3 }}
      className="min-h-0"
    >
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {[...activeState.selectedPlatforms].reverse().map((platformId) => (
            <motion.div
              key={platformId}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.95,
                height: 0,
              }}
              transition={{
                layout: {
                  type: "spring",
                  stiffness: 400,
                  damping: 30,
                },
                opacity: { duration: 0.2 },
                scale: { duration: 0.2 },
                y: {
                  duration: 0.3,
                  ease: [0.25, 0.4, 0.25, 1],
                },
              }}
              className="overflow-hidden"
            >
              {renderEditor(platformId)}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
