import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/client";
import {
  canManageBilling,
  getCurrentWorkspaceContext,
} from "@/lib/workspace-access";

const resetSchema = z.object({
  confirmName: z.string(),
});

// Clears campaign/activity data only — Workspace, members, and connected
// Instagram accounts are left untouched. Automation cascades to DmLog,
// TrackedLink, and LinkClick at the DB level; WebhookEvent and
// OperationalEvent use onDelete: SetNull (not Cascade) so they need an
// explicit deleteMany or they'd just get orphaned with a null workspaceId.
export async function POST(request: NextRequest) {
  const context = await getCurrentWorkspaceContext();
  if (!context) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  if (!canManageBilling(context.role)) {
    return NextResponse.json(
      { success: false, error: "Only the workspace owner can reset data" },
      { status: 403 }
    );
  }

  const parsed = resetSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success || parsed.data.confirmName !== context.workspace.name) {
    return NextResponse.json(
      { success: false, error: "Workspace name did not match" },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.automation.deleteMany({ where: { workspaceId: context.workspaceId } }),
    prisma.webhookEvent.deleteMany({ where: { workspaceId: context.workspaceId } }),
    prisma.operationalEvent.deleteMany({ where: { workspaceId: context.workspaceId } }),
  ]);

  return NextResponse.json({ success: true });
}
