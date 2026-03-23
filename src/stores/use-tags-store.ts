import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Tag } from '@prisma/client';

export interface TagsStore {
  tags: Tag[];
  isInitialized: boolean;

  initializeFromServer: (tags: Tag[]) => void;
  addTag: (tag: Tag) => void;
  updateTag: (id: string, updates: Partial<Pick<Tag, 'name'>>) => void;
  removeTag: (id: string) => void;
  clearTags: () => void;

  getSystemTags: () => Tag[];
  getUserTags: () => Tag[];
  getTagById: (id: string) => Tag | undefined;
  getTagByName: (name: string) => Tag | undefined;
}

export const useTagsStore = create<TagsStore>()(
  persist(
    (set, get) => ({
      tags: [],
      isInitialized: false,

      initializeFromServer: (tags: Tag[]) => {
        set({
          tags,
          isInitialized: true,
        });
      },

      addTag: (tag: Tag) => {
        set((state) => ({
          tags: [...state.tags, tag],
        }));
      },

      updateTag: (id: string, updates: Partial<Pick<Tag, 'name'>>) => {
        set((state) => ({
          tags: state.tags.map((tag) =>
            tag.id === id ? { ...tag, ...updates } : tag
          ),
        }));
      },

      removeTag: (id: string) => {
        set((state) => ({
          tags: state.tags.filter((tag) => tag.id !== id),
        }));
      },

      clearTags: () => {
        set({
          tags: [],
          isInitialized: false,
        });
      },

      getSystemTags: () => {
        const state = get();
        return state.tags.filter((tag) => tag.isSystem);
      },

      getUserTags: () => {
        const state = get();
        return state.tags.filter((tag) => !tag.isSystem);
      },

      getTagById: (id: string) => {
        const state = get();
        return state.tags.find((tag) => tag.id === id);
      },

      getTagByName: (name: string) => {
        const state = get();
        return state.tags.find((tag) => tag.name === name);
      },
    }),
    {
      name: 'tags-storage',
      storage: createJSONStorage(() => localStorage),
      
      partialize: (state) => ({
        tags: state.tags,
      }),
      
      onRehydrateStorage: () => (state) => {
        if (state?.tags && state.tags.length > 0) {
          state.isInitialized = true;
        }
      },
    }
  )
);