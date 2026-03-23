import { utilityBillRouter } from "@/server/api/routers/utility-bill";
import { tagRouter } from "@/server/api/routers/tag";
import { pushNotificationRouter } from "@/server/api/routers/push-notification";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  utilityBill: utilityBillRouter,
  tag: tagRouter,
  pushNotification: pushNotificationRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
