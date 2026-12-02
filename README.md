# nopressure.world

The NO PRESSURE waitlist site. Static, served by GitHub Pages at https://nopressure.world (DNS at GoDaddy).

- `index.html` (since Dec 2 2026, Ryan "ship it") is the locked waitlist site: ear patches shown, two products as locked "Secret 02 / 03", no prices; one join pop-up + the footer form. Built by `PROJECTS/VISUAL SYSTEM/output/np-waitlist-site-20261202/src/make_live.py` (do not hand-edit; change the source and rebuild). Same sign-up plumbing as the page it replaced, copied verbatim.
- `classic/index.html` is the previous page (scroll film, two forms), noindex, still wired. Rollback = `cp classic/index.html index.html`, drop the noindex line, push.
- Signups post straight to Klaviyo (account XVVLZu, list `VtUvii` "NO PRESSURE — Waitlist (nopressure.world)") through the public client subscriptions endpoint, with `custom_source` `nopressure.world · popup|footer` (classic: `hero|final`) and `np_*` UTM properties. No server, no secrets.
- Film: `film/*-scrub-v2.mp4`, buffered to a blob and scrubbed by scroll.
- Images come from `output/no-pressure-ig-launch-20261022` (AI renders; product and placement are provisional).
