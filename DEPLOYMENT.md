# Wardens.ca release notes

## Build

Use Node 22 or newer. There are no package dependencies or external font requests. The image and font assets are stored in assets/ along with the applicable font licences. The design uses the folded red and navy W, the wide wordmark, and the Command & Control homepage. Keep the white-on-navy reverse mark for dark surfaces. Illustrations are illustrative, never evidence of completed work.

The source of truth for bilingual descriptions and route names is pages.txt, buyers.txt and topics.txt. Each record begins with its key, English slug, French slug, image name and related page keys. A vertical bar separates the two languages in each text row. Edit build.mjs for shared templates, eligible options and the paired URL map. Run `node verify.mjs --matrix` after a build to refresh COVERAGE.md. Website content is separate from release documentation.

Use `node build.mjs` for the preview. This recreates dist/ with noindex and a closed robots file. No credentials are required. The public repository does not contain hosting account settings. For a production candidate with indexing enabled, run the following in a clean checkout.

```sh
node --check planner.js
node build.mjs --production
node verify.mjs
node test-planner.mjs
```

Serve only dist/ at the web root, including hidden .htaccess files on compatible Apache hosting. Enable directory indexes for index.html and localized error responses. Check real HTTP 404 status codes. Never deploy the repository root. Use one preferred HTTPS hostname matching the canonical URLs. Confirm the document root, certificates for both hosts, redirects, mail dependencies and rollback before cutover. Archive the prior web root including hidden files outside the served directory. Restore that archive if routing, privacy or delivery regresses. Preserve any new requests. To reproduce a prior build use a clean checkout at its verified revision with the corresponding environment settings.

## Enquiries

The production build uses the public Wardens.ca Formspree endpoint. Preview builds always omit it. Use `WARDENS_FORM="" node build.mjs --production` for a draft-only production build and pass the same environment to verification. For an approved replacement, set WARDENS_FORM to its public Formspree URL during the build and verification. Never include private credentials. The form sends JSON through a shared JavaScript fetch handler on wardens.ca or www.wardens.ca only. Staging copies cannot send from another hostname.

The visitor reviews and edits the message before transmission. The contact page supports short questions. The quote and multi-site planners share one scoped draft. Contact details, project notes and tender references are excluded from tab storage. Formspree archives submitted requests and sends a notification to High Intent. Updating a forwarding address or mailbox is separate from the site build. Update the privacy copy and both forms if the recipient changes.

Before switching on intake, confirm the receiving team, approved lines, phone routing, privacy and retention terms. Configure server-side limits, spam controls, allowed items and applicable service areas with the receiving provider or an approved backend. The client checks alone cannot enforce those restrictions. Validate both languages with authorized labelled tests. Check provider records and spam, notification delivery, recipient mailbox and reply handling separately. A retry retains a reference. Deduplicate by reference at intake. No applications, uploads or confidential plans. Do not send regulated work or employer and applicant information to general sales.

## Review record · 2027-01-01

- Both builds checked for matching localized routes, canonicals, alternates, structured page data, crawl paths, asset references and sitemap membership. Production has 94 sitemap entries. The 98 localized pages include the two draft request routes and two error pages. The preview has zero indexable entries.
- Browser checks covered all English selector paths, the French counterpart, official career links, chair comparison, a two-city language switch, a three-office project, missing tender time zone, mixed field and clothing quantities, editing and clearing the draft. Homepage width checks covered 360, 390, 412, 768, 1024, 1366, 1440 and 1920 CSS pixels in both languages. Browser simulation does not measure field performance.
- Automated network-free tests exercise routing, double-click prevention and a failed request followed by a retry. No real message sent. No production phone, inbox, field performance, search indexing, accessibility conformance, licence or service-area verification is implied.
- The employment pages point to official hiring authorities. Workplace background reading links to the Canadian Centre for Occupational Health and Safety. Keep references scoped to the relevant page. Review official destinations, jurisdictional claims, eligibility and both translations before public release. Confirm operator identity, privacy contact, permission to accept each line of work and applicable qualifications. No operational, compliance, certification or dispatch guarantees.
- All communities are selectable using free text. No city-specific coverage is asserted. Publish local pages only with confirmed capacity and useful local details.
- After launch, check live links and delivery before search submission. Record Google and Bing submission separately from actual indexing. Review enquiry quality after 30 days, quotes at 60 days and fulfilled projects before expanding local coverage at 90 days.
