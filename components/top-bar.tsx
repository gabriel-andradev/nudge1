"use client";

/**
 * Top Bar
 *
 * Instagram connection status. Page identity comes from the sidebar's
 * active-item highlight, so no redundant page title here.
 */

interface TopBarProps {
  instagramUsername: string | null;
  instagramAccountCount: number;
}

export default function TopBar({
  instagramUsername,
  instagramAccountCount,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-end h-16 px-4 lg:px-8 border-b border-border bg-background">
      {instagramAccountCount > 0 ? (
        <a href="/settings?tab=accounts" className="text-sm text-muted hover:text-foreground">
          {instagramAccountCount > 1
            ? `${instagramAccountCount} accounts`
            : `@${instagramUsername}`}
        </a>
      ) : (
        <a
          href="/api/instagram/connect"
          className="text-sm font-medium px-3 py-1.5 rounded bg-accent text-white hover:bg-accent-hover"
        >
          Connect Instagram
        </a>
      )}
    </header>
  );
}
