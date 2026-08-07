/**
 * One-off seed for a local-only screenshot of the Campaigns page.
 * Never run against a real DATABASE_URL — this is throwaway demo data.
 */
import { prisma } from "@/lib/db/client";

function daysAgo(n: number, hour = 12) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
  return d;
}

async function main() {
  const user = await prisma.user.create({
    data: {
      name: "Demo Creator",
      email: "demo@studio.store",
      emailVerified: new Date(),
    },
  });

  const sessionToken = "demo-screenshot-session-token";
  await prisma.session.create({
    data: {
      sessionToken,
      userId: user.id,
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  const workspace = await prisma.workspace.create({
    data: {
      name: "Studio Store",
      ownerId: user.id,
      utcOffsetMinutes: 480,
      dmsSentThisPeriod: 812,
    },
  });

  await prisma.workspaceMember.create({
    data: { workspaceId: workspace.id, userId: user.id, role: "OWNER" },
  });

  const account = await prisma.instagramAccount.create({
    data: {
      workspaceId: workspace.id,
      instagramId: "17800000000000001",
      username: "studio.store",
      name: "Studio Store",
      accessToken: "demo-not-a-real-token",
      tokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
      webhookSubscribed: true,
    },
  });

  const linkGuide = await prisma.automation.create({
    data: {
      workspaceId: workspace.id,
      instagramAccountId: account.id,
      name: "Spring drop reel",
      goal: "Send the size guide to anyone who comments GUIDE",
      postUrl: "https://instagram.com/p/demo1",
      keywords: ["GUIDE", "SIZE"],
      dmMessage: "Hey {username}! Here's our size guide 👉 studio.store/guide",
      publicReplyEnabled: true,
      publicReplyMessage: "Sent! Check your DMs 📩",
      isActive: true,
    },
  });

  const linkAutomation = await prisma.automation.create({
    data: {
      workspaceId: workspace.id,
      instagramAccountId: account.id,
      name: "Restock haul",
      goal: "Send the restock link to anyone who comments LINK",
      postUrl: "https://instagram.com/p/demo2",
      keywords: ["LINK"],
      dmMessage: "It's back! Grab yours here 👉 studio.store/restock",
      isActive: true,
    },
  });

  const draftAutomation = await prisma.automation.create({
    data: {
      workspaceId: workspace.id,
      instagramAccountId: account.id,
      name: "Behind the studio",
      goal: "Send a BTS discount code",
      postUrl: "https://instagram.com/p/demo3",
      keywords: ["CODE"],
      dmMessage: "Use code STUDIO10 for 10% off 👉 studio.store",
      isActive: false,
    },
  });

  const commenters = [
    "maya.co",
    "jordan.k",
    "the_realmarco",
    "aisha.does.style",
    "leo__wong",
    "ravi.creates",
    "sophie.b",
    "danny_on_ig",
  ];
  const automations = [linkGuide, linkAutomation, draftAutomation];
  const keywordFor = (a: typeof linkGuide) => a.keywords[0];

  let dmCount = 0;
  for (let day = 0; day < 14; day++) {
    const sendsToday = day === 0 ? 6 : Math.floor(Math.random() * 5) + 1;
    for (let i = 0; i < sendsToday; i++) {
      const automation = automations[Math.floor(Math.random() * 2)]; // active ones only
      const commenter = commenters[Math.floor(Math.random() * commenters.length)];
      const createdAt = daysAgo(day, 9 + Math.floor(Math.random() * 10));
      const isFailed = Math.random() < 0.05;
      dmCount++;
      await prisma.dmLog.create({
        data: {
          workspaceId: workspace.id,
          automationId: automation.id,
          instagramAccountId: account.id,
          commenterId: `ig_${commenter}_${dmCount}`,
          commenterName: commenter,
          commentText: keywordFor(automation) + " please!",
          commentId: `comment_${dmCount}`,
          matchedKeyword: keywordFor(automation),
          status: isFailed ? "FAILED" : "SENT",
          attempts: 1,
          dmSentAt: isFailed ? null : createdAt,
          errorMessage: isFailed ? "Rate limited by Meta, retry scheduled" : null,
          createdAt,
          updatedAt: createdAt,
        },
      });
    }
  }

  const trackedLink = await prisma.trackedLink.create({
    data: {
      workspaceId: workspace.id,
      automationId: linkAutomation.id,
      destinationUrl: "https://studio.store/restock",
      slug: "demo-restock",
    },
  });

  for (let i = 0; i < 340; i++) {
    await prisma.linkClick.create({
      data: {
        workspaceId: workspace.id,
        automationId: linkAutomation.id,
        trackedLinkId: trackedLink.id,
        instagramAccountId: account.id,
        createdAt: daysAgo(Math.floor(Math.random() * 30)),
      },
    });
  }

  console.log("Seeded demo workspace:", workspace.id);
  console.log("Session token to use as cookie value:", sessionToken);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
