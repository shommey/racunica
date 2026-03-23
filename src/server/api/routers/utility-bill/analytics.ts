import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { getMonthlyStatsSchema, getMonthlyTotalsSchema } from "./schemas";

export const billAnalyticsRouter = createTRPCRouter({
  getMonthlyStats: protectedProcedure
    .input(getMonthlyStatsSchema)
    .query(async ({ ctx, input }) => {
      try {
        const { startDate, endDate } = input;
        const baseWhere = {
          userId: ctx.session.user.id,
          createdAt: { gte: startDate, lte: endDate },
        };

        const [totalCount, pendingCount, paidCount, totalAmount, pendingAmount] =
          await Promise.all([
            ctx.db.utilityBill.count({ where: baseWhere }),
            ctx.db.utilityBill.count({
              where: { ...baseWhere, status: "PENDING" },
            }),
            ctx.db.utilityBill.count({ where: { ...baseWhere, status: "PAID" } }),
            ctx.db.utilityBill.aggregate({
              where: baseWhere,
              _sum: { amount: true },
            }),
            ctx.db.utilityBill.aggregate({
              where: { ...baseWhere, status: "PENDING" },
              _sum: { amount: true },
            }),
          ]);

        return {
          totalCount,
          pendingCount,
          paidCount,
          totalAmount: Number(totalAmount._sum.amount ?? 0),
          pendingAmount: Number(pendingAmount._sum.amount ?? 0),
          dateRange: { startDate, endDate },
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch monthly stats",
          cause: error,
        });
      }
    }),

  getAllTimeStats: protectedProcedure.query(async ({ ctx }) => {
    try {
      const userId = ctx.session.user.id;

      const [totalCount, totalAmount, avgAmount, maxAmount] = await Promise.all([
        ctx.db.utilityBill.count({ where: { userId } }),
        ctx.db.utilityBill.aggregate({
          where: { userId },
          _sum: { amount: true },
        }),
        ctx.db.utilityBill.aggregate({
          where: { userId },
          _avg: { amount: true },
        }),
        ctx.db.utilityBill.aggregate({
          where: { userId },
          _max: { amount: true },
        }),
      ]);

      return {
        totalCount,
        totalAmount: Number(totalAmount._sum.amount ?? 0),
        averageAmount: Number(avgAmount._avg.amount ?? 0),
        maxAmount: Number(maxAmount._max.amount ?? 0),
      };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch all-time stats",
        cause: error,
      });
    }
  }),

  getMonthlyAggregation: protectedProcedure
    .input(getMonthlyTotalsSchema)
    .query(async ({ ctx, input }) => {
      try {
        const { startDate, endDate, fillMissingMonths } = input;

        const monthlyTotals = await ctx.db.$queryRaw<
          Array<{ month: string; total_amount: bigint; bill_count: bigint }>
        >`
          SELECT
            TO_CHAR(DATE_TRUNC('month', "createdAt"), 'YYYY-MM') as month,
            COALESCE(SUM("amount"), 0) as total_amount,
            COUNT(*) as bill_count
          FROM "UtilityBill"
          WHERE "userId" = ${ctx.session.user.id}
            AND "createdAt" >= ${startDate}
            AND "createdAt" <= ${endDate}
          GROUP BY DATE_TRUNC('month', "createdAt")
          ORDER BY month ASC
        `;

        const formattedResults = monthlyTotals.map((row) => ({
          month: row.month,
          totalAmount: Number(row.total_amount),
          billCount: Number(row.bill_count),
        }));

        if (!fillMissingMonths) {
          return formattedResults;
        }

        const completeMonthlyData: Array<{
          month: string;
          totalAmount: number;
          billCount: number;
        }> = [];
        const currentDate = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          1,
        );
        const endDateNormalized = new Date(
          endDate.getFullYear(),
          endDate.getMonth(),
          1,
        );

        while (currentDate <= endDateNormalized) {
          const monthKey = currentDate.toISOString().slice(0, 7);
          const existingData = formattedResults.find(
            (row) => row.month === monthKey,
          );

          completeMonthlyData.push({
            month: monthKey,
            totalAmount: existingData?.totalAmount ?? 0,
            billCount: existingData?.billCount ?? 0,
          });

          currentDate.setMonth(currentDate.getMonth() + 1);
        }

        return completeMonthlyData;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch monthly aggregation",
          cause: error,
        });
      }
    }),

  getTopExpenses: protectedProcedure.query(async ({ ctx }) => {
    try {
      const topExpenses = await ctx.db.utilityBill.findMany({
        where: { userId: ctx.session.user.id },
        select: { recipientName: true, amount: true, createdAt: true },
        orderBy: { amount: "desc" },
        take: 10,
      });

      return topExpenses.map((e) => ({ ...e, amount: Number(e.amount) }));
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch top expenses",
        cause: error,
      });
    }
  }),
});
