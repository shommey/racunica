import { createTRPCRouter } from "@/server/api/trpc";
import { billCrudRouter } from "./crud";
import { billAnalyticsRouter } from "./analytics";

export const utilityBillRouter = createTRPCRouter({
  ...billCrudRouter._def.procedures,
  ...billAnalyticsRouter._def.procedures,
});
