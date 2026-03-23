"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
type DisplayTag = { id: string; name: string; isSystem: boolean };

interface BillsTagsDisplayProps {
  tags: DisplayTag[];
  onTagClick?: (tag: DisplayTag) => void;
  selectedTags?: DisplayTag[];
  variant?: "default" | "secondary" | "outline";
  size?: "sm" | "md";
  className?: string;
  emptyMessage?: string;
  showEmpty?: boolean;
  initialDisplayCount?: number;
  expandable?: boolean;
}

export function BillsTagsDisplay({
  tags,
  onTagClick,
  selectedTags = [],
  variant,
  size = "md",
  className,
  emptyMessage = "Nema tagova",
  showEmpty = false,
  initialDisplayCount = 3,
  expandable = true,
}: BillsTagsDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const selectedTagIds = new Set(selectedTags.map((tag) => tag.id));

  if (tags.length === 0) {
    if (!showEmpty) return null;
    return (
      <div className={cn("text-muted-foreground text-sm", className)}>
        {emptyMessage}
      </div>
    );
  }

  const shouldShowExpandButton =
    expandable && tags.length > initialDisplayCount;
  const displayTags =
    shouldShowExpandButton && !isExpanded
      ? tags.slice(0, initialDisplayCount)
      : tags;
  const hiddenTagsCount = tags.length - initialDisplayCount;

  const getTagVariant = (tag: DisplayTag) => {
    if (variant) return variant;
    if (selectedTagIds.has(tag.id)) return "default";
    return tag.isSystem ? "secondary" : "outline";
  };

  const handleTagClick = (tag: DisplayTag) => {
    if (onTagClick) {
      onTagClick(tag);
    }
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {displayTags.map((tag) => (
        <Badge
          key={tag.id}
          variant={getTagVariant(tag)}
          className={cn(
            "transition-colors duration-200",
            onTagClick && "cursor-pointer hover:opacity-80 active:scale-95",
            selectedTagIds.has(tag.id) &&
              onTagClick &&
              "ring-primary/20 ring-2",
            size === "sm" && "px-2 py-0.5 text-xs",
            size === "md" && "px-3 py-1 text-sm",
          )}
          onClick={() => handleTagClick(tag)}
          role={onTagClick ? "button" : undefined}
          tabIndex={onTagClick ? 0 : undefined}
          onKeyDown={
            onTagClick
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleTagClick(tag);
                  }
                }
              : undefined
          }
        >
          {tag.name}
        </Badge>
      ))}

      {shouldShowExpandButton && (
        <Button
          variant="outline"
          size={size === "sm" ? "sm" : "default"}
          className={cn(
            "hover:bg-accent transition-all duration-200",
            size === "sm" && "h-6 px-2 text-xs",
            size === "md" && "h-8 px-3 text-sm",
          )}
          onClick={toggleExpanded}
        >
          {isExpanded ? "Sakrij" : `+${hiddenTagsCount}`}
        </Button>
      )}
    </div>
  );
}
