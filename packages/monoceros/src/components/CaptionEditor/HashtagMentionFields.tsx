import { useState } from "react";
import { Hash } from "lucide-react";

import { Button } from "../Button";
import { FieldLabel } from "../Field";
import { Input } from "../Input";

export interface HashtagMentionFieldsProps {
  mentions: string[];
  hashtags: string[];
  onAddMention: (mention: string) => void;
  onRemoveMention: (mention: string) => void;
  onAddHashtag: (tag: string) => void;
  onRemoveHashtag: (tag: string) => void;
}

interface TagInputFieldProps {
  inputValue: string;
  onInputChange: (value: string) => void;
  onAddItem: () => void;
  placeholder: string;
  inputTestId: string;
  buttonTestId: string;
  currentItems: string[];
  onRemoveItem: (item: string) => void;
  fieldLabel: string;
  labelTestId: string;
  tagPrefix: "@" | "#";
}

function TagInputField({
  inputValue,
  onInputChange,
  onAddItem,
  placeholder,
  inputTestId,
  buttonTestId,
  currentItems,
  onRemoveItem,
  fieldLabel,
  labelTestId,
  tagPrefix,
}: TagInputFieldProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onAddItem();
    }
  };

  return (
    <div>
      <FieldLabel dataTestId={labelTestId}>{fieldLabel}</FieldLabel>
      <div className="mt-2 space-y-2">
        <div className="flex gap-2">
          <Input
            dataTestId={inputTestId}
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1"
            onKeyDown={handleKeyDown}
          />
          <Button
            dataTestId={buttonTestId}
            onClick={onAddItem}
            disabled={!inputValue.trim()}
          >
            Add
          </Button>
        </div>
        {currentItems.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {currentItems.map((item) => (
              <div
                key={item}
                className="bg-secondary text-secondary-foreground flex items-center gap-2 rounded-full px-3 py-1 text-sm"
              >
                <span>
                  {tagPrefix}
                  {item}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item)}
                  className="hover:text-foreground text-muted-foreground cursor-pointer"
                  aria-label={`Remove ${tagPrefix === "@" ? "account" : "hashtag"}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function HashtagMentionFields({
  mentions,
  hashtags,
  onAddMention,
  onRemoveMention,
  onAddHashtag,
  onRemoveHashtag,
}: HashtagMentionFieldsProps) {
  const [newMention, setNewMention] = useState("");
  const [newHashtag, setNewHashtag] = useState("");

  const handleAddMention = () => {
    if (!newMention.trim()) return;
    onAddMention(newMention.trim().replace(/^@+/, ""));
    setNewMention("");
  };

  const handleAddHashtag = () => {
    if (!newHashtag.trim()) return;
    onAddHashtag(newHashtag.trim().replace(/^#+/, ""));
    setNewHashtag("");
  };

  return (
    <div className="space-y-4">
      <TagInputField
        inputValue={newMention}
        onInputChange={setNewMention}
        onAddItem={handleAddMention}
        placeholder="@brandaccount"
        inputTestId="new-brand-account-input"
        buttonTestId="add-brand-account-btn"
        currentItems={mentions}
        onRemoveItem={onRemoveMention}
        fieldLabel="Who should the creator tag?"
        labelTestId="who-should-the-creator-tag-label"
        tagPrefix="@"
      />
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Hash className="h-4 w-4" />
          <FieldLabel dataTestId="any-campaign-hashtags-label">
            Campaign hashtags (Optional)
          </FieldLabel>
        </div>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              dataTestId="new-hashtag-input"
              value={newHashtag}
              onChange={(e) => setNewHashtag(e.target.value)}
              placeholder="#campaignhashtag"
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddHashtag();
                }
              }}
            />
            <Button
              dataTestId="add-hashtag-btn"
              onClick={handleAddHashtag}
              disabled={!newHashtag.trim()}
            >
              Add
            </Button>
          </div>
          {hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag) => (
                <div
                  key={tag}
                  className="bg-secondary text-secondary-foreground flex items-center gap-2 rounded-full px-3 py-1 text-sm"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveHashtag(tag)}
                    className="hover:text-foreground text-muted-foreground cursor-pointer"
                    aria-label="Remove hashtag"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
