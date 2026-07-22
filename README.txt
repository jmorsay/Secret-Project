BelugaJobs — functional prototype
=================================

HOW TO USE
  Unzip, then open  index.html  in any modern browser. Flag images and icons
  load from public CDNs, so be online the first time you open it.

WHAT'S FUNCTIONAL NOW (state persists between visits, stored in your browser)
  • Sign in    — signin.html creates a real session from your email (or one
                 click on passkey/Google/Apple/Microsoft). Your initials appear
                 in the nav avatar everywhere. Sign out from the Screens menu.
  • Feed       — click "Share an update…" to write and publish a post; your
                 posts appear at the top and survive reloads; delete with the
                 trash icon. Like buttons actually toggle and update counts.
  • Job search — the keyword and location fields filter the results live as
                 you type; the count updates. Bookmark buttons save jobs.
  • Job detail — Easy Apply submits (button turns green "Applied" and stays
                 that way). Save/bookmark persists.
  • Settings   — flag order (drag), per-flag hide, the privacy toggles, and
                 the EU consolidation switch are all remembered. "Reset all"
                 clears saved settings.
  • Screens menu (blue button, bottom-right) — jump to any of the 19 screens;
                 shows who's signed in, with a sign-out button.

RESETTING EVERYTHING
  All state lives in your browser's localStorage for this folder. To wipe it,
  use the browser's "Clear site data," or open DevTools console and run:
  localStorage.clear()

SCREENS INCLUDED
  Public:      index (landing), signin
  Job seeker:  feed, feed-citizenship, jobs, job-detail, settings, profile
  Profiles:    other (normal + citizenship view), travis, american,
               unverified, banned, recruiter-flag
  Companies:   amazon (verified), amaz0ne (typosquat scam)
  Recruiter:   recruiter dashboard
  Reference:   markers (marker system legend)
