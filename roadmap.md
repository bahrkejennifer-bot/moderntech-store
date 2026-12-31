# Homepage conversion
- [x] Replace the lifestyle-led homepage with a compact, mobile-first Amazon selection from verified active catalog records.
- [x] Keep direct product anchors and record product clicks with incoming campaign parameters using existing tracking.
- [x] Verify product images, affiliate destinations, mobile layout, existing routes, and current update/publishing limitations.
- [x] Add a prominent two-path selector on the homepage with catalog-backed tech picks and existing paid digital downloads.
- [x] Verify both paths, each offer destination, mobile layout, and report automation limitations without publishing.

# Homepage launch presentation
- [x] Redesign the existing homepage with a cinematic product-led opening, accessible featured-product controls, curated tech and digital guides.
- [x] Preserve catalog-backed links and disclosures, verify mobile/desktop interactions and deep links, and leave the live site unpublished.

# Dead-link fix + cheatsheet refresh (uploaded prompt 5)
- [x] Confirm authoritative Amazon Associates tag: user confirmed moderntech02-20 site-wide (memory updated).
- [x] Apply ASIN replacement table, tag fixes, sponsored-redirect cleanup, and removals across homepage, gift finder, hardcoded arrays, scraped_products (292 rows clean) and product_redirects (51 rows clean).
- [x] Refresh /tech-gift-cheatsheet: retitled 2026, moderntech.store, prices removed, "Check today's price on Amazon" links, © 2026 footer (site-wide footer year also fixed).
- [x] Preserve /office-essentials; no route/layout/styling changes; em dashes removed from touched copy. Build OK, 52 tests pass.

# Support chat with human handoff
- [x] Confirm shape/storage/handoff: one conversation, database storage, email transcript to info@moderntech.store.
- [x] Create support_conversations + support_messages tables (service-role only).
- [x] Build support-chat edge function (help-docs answers, order lookup by email, escalate action emails transcript).
- [x] Build SupportChat widget, mounted site-wide except /links, /free-guide, /admin, /the-signal, /blog.
- [ ] Deploy support-chat function - BLOCKED: needs user's explicit deploy approval.

- [ ] Finish Google Search Console: publish (tag added to index.html), verify, add site, submit sitemap
- [x] Add Nov 8 2026 "The Modern Tech Edit: A Full Week of Useful Tech" article as featured + collection links

# November 18 Weekly Edit (preview only)
- [x] Add the supplied five-section, 19-product edition and feature it before existing editions.
- [x] Add matching picks to existing collection destinations without changing routes or catalog data.
- [x] Verify supplied figures, destinations, photos and mobile/desktop presentation; do not publish.

# Black Friday readiness (preview only)
- [x] Repair narrow header, restore newsletter branding/canonical redirects, and remove volatile rendered editorial claims.
- [x] Preserve seven campaign picks, verify images/links and dated compact archive presentation.
- [x] Compare November 18 preview/live state, run tests and visual checks, and report pending deployment differences.

# Scoped affiliate and email payload repair (preview only)
- [x] Update active/generated affiliate IDs while retaining closed IDs only for legacy normalization.
- [x] Add meaningful plain-text queue bodies and verify without sending emails, deploying or publishing.

# Publish-readiness corrections (preview only)
- [x] Restore The Edit public newsletter labels, canonical routes and approved signup headline.
- [x] Gate the unreviewed November 18 article and collection additions behind a default-off published flag.
- [x] Run the full tests and preview checks; preserve music, affiliate logic, email payloads and mobile header layout; do not publish.

# Four live-parity reversions (preview only)
- [x] Restore the supplied live holiday note, weekly intro/four notes and Anker image.
- [x] Remove editorial helper calls from public rendering, run all tests and preserve protected work without publishing.

# Free Downloads
- [x] Add /free-downloads and email-gated Kids First Tablet handout page, footer link, sitemap.

# Tablet episode pages (preview only)
- [x] Add the four owner-supplied episode picks, local images, route and one sitemap entry.
- [x] Apply page-local blush/ivory styling without changing handout signup or PDF behavior; run tests and mobile/desktop checks without publishing.

# Protected tablet handout (preview only)
- [x] Require email and page-specific consent through the existing subscribers list, without browser-storage unlocks.
- [x] Move the original PDF outside public assets and add expiring, server-validated downloads with background email queuing.
- [x] Verify with isolated mocks only, without sending emails, deployment or publishing.
- [ ] Activate protected download service - BLOCKED: deployment is explicitly prohibited in this request.

# New phone podcast sheet (preview only)
- [x] Add the supplied page-one preview and new landing page using the existing holiday handout styles.
- [x] Embed the unchanged PDF in its own protected function, preserving suppression and one-hour signed downloads without sending email.
- [x] Add the first Podcast Downloads card and route; verify with isolated tests and preview checks only.
- [ ] Activate the new download function - BLOCKED: deployment is explicitly prohibited.
