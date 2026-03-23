import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { createTRPCRouter, protectedProcedure, nonDemoProcedure } from "@/server/api/trpc";

const tagNameSchema = z.object({
  name: z.string().min(1).max(50).trim().toLowerCase(),
});
const createTagSchema = tagNameSchema;
const updateTagSchema = tagNameSchema.extend({ id: z.string().cuid() });

export const tagRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    try {
      return ctx.db.tag.findMany({
        where: {
          OR: [{ isSystem: true }, { userId: ctx.session.user.id }],
        },
        orderBy: {
          isSystem: "desc",
        },
        select: {
          id: true,
          name: true,
          isSystem: true,
        },
      });
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch tags",
        cause: error,
      });
    }
  }),

  create: nonDemoProcedure
    .input(createTagSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const existing = await ctx.db.tag.findFirst({
          where: {
            name: input.name,
            OR: [{ isSystem: true }, { userId: ctx.session.user.id }],
          },
        });

        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Tag with this name already exists",
          });
        }

        return ctx.db.tag.create({
          data: {
            name: input.name,
            userId: ctx.session.user.id,
            isSystem: false,
          },
          select: {
            id: true,
            name: true,
            isSystem: true,
          },
        });
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create tag",
          cause: error,
        });
      }
    }),

  update: nonDemoProcedure
    .input(updateTagSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, name } = input;

        const tag = await ctx.db.tag.findUnique({ where: { id } });

        if (!tag) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Tag not found",
          });
        }

        if (tag.isSystem || tag.userId !== ctx.session.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Cannot update system tags or other users' tags",
          });
        }

        if (name !== tag.name) {
          const existing = await ctx.db.tag.findFirst({
            where: {
              name,
              OR: [{ isSystem: true }, { userId: ctx.session.user.id }],
            },
          });

          if (existing) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "Tag with this name already exists",
            });
          }
        }

        return ctx.db.tag.update({
          where: { id },
          data: { name },
          select: {
            id: true,
            name: true,
            isSystem: true,
          },
        });
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update tag",
          cause: error,
        });
      }
    }),

  delete: nonDemoProcedure
    .input(z.object({ id: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const tag = await ctx.db.tag.findUnique({ where: { id: input.id } });

        if (!tag) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Tag not found",
          });
        }

        if (tag.isSystem || tag.userId !== ctx.session.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Cannot delete system tags or other users' tags",
          });
        }

        await ctx.db.tag.delete({ where: { id: input.id } });

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete tag",
          cause: error,
        });
      }
    }),
});
