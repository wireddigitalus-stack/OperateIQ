import { redirect } from "next/navigation";
import { parseSandboxTab } from "@/lib/sandbox-data";

export default async function LegacySandboxRedirect({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const tab = params?.tab ? parseSandboxTab(params.tab) : null;
  redirect(tab ? `/test-drive?tab=${tab}` : "/test-drive");
}
