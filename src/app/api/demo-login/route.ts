import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { signIn } from "@/server/auth";
import { env } from "@/env";

export async function GET() {
  if (env.ENABLE_DEMO_ACCOUNT !== "true") {
    redirect("/");
  }

  try {
    await signIn("credentials", {
      email: "demo",
      password: "demo",
      redirectTo: "/bills",
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Demo login failed:", error);
    redirect("/?error=demo-unavailable");
  }
}
