import { api } from "@/trpc/react";
import { toast } from "sonner";
import { type BillListItem } from "@/types/bill";
import { type BillStatus } from "@/types/nbs-qr";

export function useBillCreate() {
  const utils = api.useUtils();

  const mutation = api.utilityBill.create.useMutation({
    onSuccess: () => {
      toast.success("Račun je uspešno kreiran!");
      void utils.utilityBill.getAll.invalidate();
      void utils.utilityBill.getMonthlyStats.invalidate();
    },
    onError: (error) => {
      toast.error(`Greška pri kreiranju računa: ${error.message}`);
    },
  });

  return {
    ...mutation,
    mutate: (input: Parameters<typeof mutation.mutate>[0]) => {
      mutation.mutate({
        ...input,
        billCategory: input.billCategory ?? "ostalo",
      });
    },
    mutateAsync: (input: Parameters<typeof mutation.mutateAsync>[0]) => {
      return mutation.mutateAsync({
        ...input,
        billCategory: input.billCategory ?? "ostalo",
      });
    },
  };
}

export function useBillUpdate() {
  const utils = api.useUtils();

  const mutation = api.utilityBill.update.useMutation({
    onMutate: async (updateData) => {
      await utils.utilityBill.getAll.cancel();
      await utils.utilityBill.getById.cancel({ id: updateData.id });

      const previousAllData = utils.utilityBill.getAll.getData();
      const previousBillData = utils.utilityBill.getById.getData({
        id: updateData.id,
      });

      utils.utilityBill.getAll.setData({}, (old) => {
        if (!old) return old;

        return {
          ...old,
          bills: old.bills.map((bill) =>
            bill.id === updateData.id ? { ...bill, ...updateData } : bill,
          ),
        };
      });

      utils.utilityBill.getById.setData({ id: updateData.id }, (old) =>
        old ? ({ ...old, ...updateData } as typeof old) : old,
      );

      return { previousAllData, previousBillData };
    },
    onError: (error, variables, context) => {
      toast.error(`Greška pri ažuriranju računa: ${error.message}`);

      // Rollback optimistic updates
      if (context?.previousAllData) {
        utils.utilityBill.getAll.setData({}, context.previousAllData);
      }
      if (context?.previousBillData) {
        utils.utilityBill.getById.setData(
          { id: variables.id },
          context.previousBillData,
        );
      }
    },
    onSuccess: () => {
      toast.success("Račun je uspešno ažuriran!");
      // Invalidate and refetch to ensure consistency
      void utils.utilityBill.getAll.invalidate();
      void utils.utilityBill.getMonthlyStats.invalidate();
    },
  });

  // Create enhanced mutation that automatically injects notification settings
  return {
    ...mutation,
    mutate: (input: Parameters<typeof mutation.mutate>[0]) => {
      mutation.mutate({
        ...input,
        billCategory: input.billCategory ?? "ostalo",
      });
    },
    mutateAsync: (input: Parameters<typeof mutation.mutateAsync>[0]) => {
      return mutation.mutateAsync({
        ...input,
        billCategory: input.billCategory ?? "ostalo",
      });
    },
  };
}

export function useBillStatusUpdate() {
  const utils = api.useUtils();

  return api.utilityBill.update.useMutation({
    onMutate: async ({ id, status }) => {
      if (!status) return;

      await utils.utilityBill.getAll.cancel();

      // Snapshot the previous value
      const previousData = utils.utilityBill.getAll.getData();

      // Optimistically update to the new value
      utils.utilityBill.getAll.setData({}, (old) => {
        if (!old) return old;

        return {
          ...old,
          bills: old.bills.map((bill) =>
            bill.id === id ? { ...bill, status } : bill,
          ),
        };
      });

      return { previousData };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousData) {
        utils.utilityBill.getAll.setData({}, context.previousData);
      }
    },
    onSuccess: () => {
      void utils.utilityBill.getAll.invalidate();
      void utils.utilityBill.getMonthlyStats.invalidate();
    },
  });
}

export function useBillDelete() {
  const utils = api.useUtils();

  return api.utilityBill.delete.useMutation({
    onMutate: async ({ id }) => {
      await utils.utilityBill.getAll.cancel();

      const previousData = utils.utilityBill.getAll.getData();

      utils.utilityBill.getAll.setData({}, (old) => {
        if (!old) return old;

        return {
          ...old,
          bills: old.bills.filter((bill) => bill.id !== id),
          pagination: {
            ...old.pagination,
            totalCount: old.pagination.totalCount - 1,
          },
        };
      });

      return { previousData };
    },
    onError: (_err, _variables, context) => {
      toast.error(`Greška pri brisanju računa`);
      if (context?.previousData) {
        utils.utilityBill.getAll.setData({}, context.previousData);
      }
    },
    onSuccess: () => {
      toast.success("Račun je uspešno obrisan!");
      void utils.utilityBill.getAll.invalidate();
      void utils.utilityBill.getMonthlyStats.invalidate();
    },
  });
}

export function useBillArchive() {
  const statusMutation = useBillStatusUpdate();

  return {
    mutate: (variables: { id: string }) => {
      statusMutation.mutate({
        id: variables.id,
        status: "ARCHIVED",
      });
    },
    isPending: statusMutation.isPending,
    error: statusMutation.error,
  };
}

export function useBillMutations() {
  const createBill = useBillCreate();
  const updateBill = useBillUpdate();
  const statusUpdate = useBillStatusUpdate();
  const deleteBill = useBillDelete();
  const archiveBill = useBillArchive();

  return {
    create: createBill,
    update: updateBill,
    delete: deleteBill,

    setStatus: (bill: BillListItem, status: BillStatus) => {
      statusUpdate.mutate({ id: bill.id, status });
    },

    togglePaid: (bill: BillListItem) => {
      const newStatus = bill.status === "PAID" ? "PENDING" : "PAID";
      statusUpdate.mutate({ id: bill.id, status: newStatus });
    },

    remove: (bill: BillListItem) => {
      deleteBill.mutate({ id: bill.id });
    },

    archive: (bill: BillListItem) => {
      archiveBill.mutate({ id: bill.id });
    },

    // Loading states
    isCreating: createBill.isPending,
    isUpdating: updateBill.isPending,
    isUpdatingStatus: statusUpdate.isPending,
    isDeleting: deleteBill.isPending,
    isArchiving: archiveBill.isPending,

    // Errors
    createError: createBill.error,
    updateError: updateBill.error,
    statusError: statusUpdate.error,
    deleteError: deleteBill.error,
    archiveError: archiveBill.error,
  };
}
