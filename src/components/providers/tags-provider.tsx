"use client";

import { useEffect } from "react";
import { useTagsStore } from "@/stores/use-tags-store";
import { api } from "@/trpc/react";
import type { Tag } from "@prisma/client";

interface TagsProviderProps {
  children: React.ReactNode;
}

export function TagsProvider({ children }: TagsProviderProps) {
  const { isInitialized, initializeFromServer } = useTagsStore();

  const { data: serverTags } = api.tag.getAll.useQuery(undefined, {
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!isInitialized && serverTags) {
      initializeFromServer(serverTags as Tag[]);
    }
  }, [serverTags, isInitialized, initializeFromServer]);

  return <>{children}</>;
}
