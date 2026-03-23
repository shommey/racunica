import { api } from "@/trpc/react";
import { toast } from "sonner";

export function useTagCreate() {
  const utils = api.useUtils();

  return api.tag.create.useMutation({
    onSuccess: () => {
      void utils.tag.getAll.invalidate();
    },
    onError: (error) => {
      if (error.data?.code === "CONFLICT") {
        toast.error("Tag sa tim imenom već postoji");
      } else {
        toast.error(`Greška pri kreiranju taga: ${error.message}`);
      }
    },
  });
}

export function useTagUpdate() {
  const utils = api.useUtils();

  return api.tag.update.useMutation({
    onMutate: async (updateData) => {
      await utils.tag.getAll.cancel();

      const previousTags = utils.tag.getAll.getData();

      utils.tag.getAll.setData(undefined, (old) => {
        if (!old) return old;
        return old.map((tag) =>
          tag.id === updateData.id ? { ...tag, name: updateData.name } : tag,
        );
      });

      return { previousTags };
    },
    onError: (error, _variables, context) => {
      if (context?.previousTags) {
        utils.tag.getAll.setData(undefined, context.previousTags);
      }

      if (error.data?.code === "CONFLICT") {
        toast.error("Tag sa tim imenom već postoji");
      } else if (error.data?.code === "FORBIDDEN") {
        toast.error("Ne možete menjati sistemske tagove");
      } else {
        toast.error(`Greška pri ažuriranju taga: ${error.message}`);
      }
    },
    onSuccess: () => {
      void utils.tag.getAll.invalidate();
    },
  });
}

export function useTagDelete() {
  const utils = api.useUtils();

  return api.tag.delete.useMutation({
    onMutate: async ({ id }) => {
      await utils.tag.getAll.cancel();
      await utils.utilityBill.getAll.cancel();

      const previousTags = utils.tag.getAll.getData();
      const previousBills = utils.utilityBill.getAll.getData();

      const tagToDelete = previousTags?.find((tag) => tag.id === id);

      // Optimistically remove tag from available tags
      utils.tag.getAll.setData(undefined, (old) => {
        if (!old) return old;
        return old.filter((tag) => tag.id !== id);
      });

      // Optimistically remove tag from bills
      utils.utilityBill.getAll.setData({}, (old) => {
        if (!old) return old;
        return {
          ...old,
          bills: old.bills.map((bill) => ({
            ...bill,
            tags: bill.tags.filter((tag) => tag.id !== id),
          })),
        };
      });

      return { previousTags, previousBills, tagToDelete };
    },
    onError: (error, _variables, context) => {
      // Rollback optimistic updates
      if (context?.previousTags) {
        utils.tag.getAll.setData(undefined, context.previousTags);
      }
      if (context?.previousBills) {
        utils.utilityBill.getAll.setData({}, context.previousBills);
      }

      if (error.data?.code === "FORBIDDEN") {
        toast.error("Ne možete obrisati sistemske tagove");
      } else if (error.data?.code === "NOT_FOUND") {
        toast.error("Tag nije pronađen");
      } else {
        toast.error(`Greška pri brisanju taga: ${error.message}`);
      }
    },
    onSuccess: (_, _variables, context) => {
      const tagName = context?.tagToDelete?.name ?? "Tag";
      toast.success(`${tagName} je obrisan!`);
      void utils.tag.getAll.invalidate();
      void utils.utilityBill.getAll.invalidate();
    },
  });
}

export function useTagMutations() {
  const createTag = useTagCreate();
  const updateTag = useTagUpdate();
  const deleteTag = useTagDelete();

  return {
    createTag,
    updateTag,
    deleteTag,

    isLoading:
      createTag.isPending || updateTag.isPending || deleteTag.isPending,
  };
}
