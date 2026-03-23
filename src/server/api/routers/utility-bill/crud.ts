import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { createTRPCRouter, protectedProcedure, nonDemoProcedure } from "@/server/api/trpc";
import {
  queueBillReminder,
  removeBillReminders,
  shouldQueueBillReminder,
} from "@/lib/notifications/push-notifications-server";
import {
  createUtilityBillSchema,
  updateUtilityBillSchema,
  getUtilityBillsSchema,
} from "./schemas";

export const billCrudRouter = createTRPCRouter({
  create: nonDemoProcedure
    .input(createUtilityBillSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.session.user.id;
        const { billCategory, tags, ...billData } = input;
        const tagIds = tags.map((tag) => tag.id);

        const bill = await ctx.db.utilityBill.create({
          data: {
            ...billData,
            userId,
            createdAt: input.createdAt ?? new Date(),
            scannedAt:
              input.scannedAt !== undefined
                ? input.scannedAt
                : input.isManualEntry
                  ? null
                  : new Date(),
            tags:
              tagIds && tagIds.length > 0
                ? {
                    connect: tagIds.map((id) => ({ id })),
                  }
                : undefined,
          },
        });

        const { shouldNotify, reminderDays } =
          await shouldQueueBillReminder(
            userId,
            input.status,
            input.dueDate,
          );

        if (shouldNotify && input.dueDate) {
          await queueBillReminder(
            userId,
            {
              id: bill.id,
              recipientName: input.recipientName,
              amount: Number(input.amount),
              dueDate: input.dueDate,
              category: billCategory ?? "ostalo",
            },
            reminderDays,
          );
        }

        return bill;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create utility bill",
          cause: error,
        });
      }
    }),

  getAll: protectedProcedure
    .input(getUtilityBillsSchema)
    .query(async ({ ctx, input }) => {
      const {
        page,
        limit,
        status,
        search,
        sortBy,
        sortOrder,
        startDate,
        endDate,
        tagIds,
      } = input;

      const where = {
        userId: ctx.session.user.id,
        ...(status && { status }),
        ...(search && {
          OR: [
            {
              recipientName: { contains: search, mode: "insensitive" as const },
            },
            { purpose: { contains: search, mode: "insensitive" as const } },
          ],
        }),
        ...(startDate || endDate
          ? {
              createdAt: {
                ...(startDate && { gte: startDate }),
                ...(endDate && { lte: endDate }),
              },
            }
          : {}),
        ...(tagIds &&
          tagIds.length > 0 && { tags: { some: { id: { in: tagIds } } } }),
      };

      const [totalCount, bills] = await Promise.all([
        ctx.db.utilityBill.count({ where }),
        ctx.db.utilityBill.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
          select: {
            id: true,
            paymentType: true,
            recipientAccount: true,
            recipientName: true,
            referenceNumber: true,
            amount: true,
            currency: true,
            isManualEntry: true,
            createdAt: true,
            scannedAt: true,
            dueDate: true,
            status: true,
            tags: { select: { id: true, name: true, isSystem: true } },
          },
        }),
      ]);

      const totalPages = Math.ceil(totalCount / limit);

      return {
        bills: bills.map((bill) => ({
          ...bill,
          amount: Number(bill.amount),
        })),
        pagination: {
          page,
          limit,
          totalCount,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().cuid() }))
    .query(async ({ ctx, input }) => {
      try {
        const bill = await ctx.db.utilityBill.findFirst({
          where: { id: input.id, userId: ctx.session.user.id },
          include: {
            tags: true,
          },
        });

        if (!bill) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Utility bill not found",
          });
        }

        return bill;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch utility bill",
          cause: error,
        });
      }
    }),

  update: nonDemoProcedure
    .input(updateUtilityBillSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.session.user.id;
        const { id, billCategory, tags, ...updateData } = input;
        const tagIds = tags?.map((tag) => tag.id);

        const existingBill = await ctx.db.utilityBill.findFirst({
          where: {
            id,
            userId,
          },
        });

        if (!existingBill) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Utility bill not found",
          });
        }

        const updatedBill = await ctx.db.utilityBill.update({
          where: { id },
          data: {
            ...updateData,
            ...(tagIds !== undefined && {
              tags:
                tagIds.length > 0
                  ? {
                      set: tagIds.map((id) => ({ id })),
                    }
                  : {
                      set: [],
                    },
            }),
          },
        });

        const effectiveStatus = updateData.status ?? existingBill.status;
        const effectiveDueDate = updateData.dueDate ?? existingBill.dueDate;

        const { shouldNotify, reminderDays } =
          await shouldQueueBillReminder(
            userId,
            effectiveStatus,
            effectiveDueDate,
          );

        // Always clean up old reminders for this bill on update
        await removeBillReminders(userId, id);

        if (shouldNotify && effectiveDueDate) {
          await queueBillReminder(
            userId,
            {
              id: updatedBill.id,
              recipientName: updatedBill.recipientName,
              amount: Number(updatedBill.amount),
              dueDate: effectiveDueDate,
              category: billCategory ?? "ostalo",
            },
            reminderDays,
          );
        }

        return updatedBill;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update utility bill",
          cause: error,
        });
      }
    }),

  delete: nonDemoProcedure
    .input(z.object({ id: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const existingBill = await ctx.db.utilityBill.findFirst({
          where: {
            id: input.id,
            userId: ctx.session.user.id,
          },
        });

        if (!existingBill) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Utility bill not found",
          });
        }

        await ctx.db.utilityBill.delete({
          where: { id: input.id },
        });

        await removeBillReminders(ctx.session.user.id, input.id);

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete utility bill",
          cause: error,
        });
      }
    }),
});
