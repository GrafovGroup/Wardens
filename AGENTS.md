# Wardens.ca project handoff

## Resume work

This repository contains the complete editable bilingual website. Begin with the existing implementation. Inspect the working tree and read README.md, COVERAGE.md and DEPLOYMENT.md. Run `npm test` from the root to establish a baseline. Node 22 or newer is sufficient to build and check the site without downloading dependencies. For a local browser preview use `npm run dev` with Python 3 available.

## Product and design

- Homepage 02, Command & Control, is approved. Use the folded W emblem, wide wordmark, navy and scarlet palette and local typefaces in assets/. The hero centres the warden with the headline on the left and a five-choice selector on the right. Preserve the visible vest lettering at small widths.
- Lead with fire safety plans, evacuation chairs and team training. Keep all twelve divisions discoverable in the homepage index and footer. COVERAGE.md lists the bilingual paths and permitted actions. Preserve the separate candidate and employer journeys. Candidates use official hiring resources.
- Keep English and Québec French pages in sync. A language switch should retain compatible project selections and site quantities. Use clear Canadian wording and avoid unsupported service, licence, compliance, availability or dispatch claims.
- The site supports Canadian communities through location entry. Add geographic pages only where verified local information helps a buyer.

## Editing and verification

- Edit shared templates, page definitions and routing in build.mjs. Edit division records in pages.txt, selected services and guides in topics.txt, and industry pages in buyers.txt. Keep translated fields paired and route keys stable. See DEPLOYMENT.md for the record format.
- Use style.css for design and planner.js for the selector, worksheets, comparison and multi-site request logic. Treat dist/ as generated output. Every build replaces it.
- Run `npm test` after changes. If routes change, regenerate the matrix with `node verify.mjs --matrix` after building. Check desktop and mobile layouts, exact language counterparts, quote selections, printable summaries and career links when affected.
- To check the production sitemap run `npm run build:production && npm run check`, then restore the preview with `npm run build`. These commands generate files locally.

## Integration status at handoff

The owner plans to supply a Wardens-specific Formspree URL. Leave WARDENS_FORM unset for draft-only operation. With no endpoint, the visitor can print or copy a project summary. Contact details and live sends are disabled. A configured public endpoint is embedded during the build. Never use another brand's endpoint or commit private credentials.

When the endpoint is supplied, review the delivery checks in DEPLOYMENT.md. Distinguish simulated tests from provider acceptance and confirmed inbox receipt. Verify phone routing separately. Live hosting, DNS, mail and search submissions are independent release tasks. The public repository excludes private commercial research and host-specific account settings.
