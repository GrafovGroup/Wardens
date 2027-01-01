# Wardens.ca

Bilingual Canadian website for workplace fire safety, evacuation equipment and related services. The approved Command & Control homepage, all 12 divisions, local imagery, logos, fonts, printable worksheets and multi-site request planner are included.

## Open in Codex

Select **GrafovGroup/Wardens** and start from **main**. [AGENTS.md](AGENTS.md) explains the design decisions, file structure and work remaining. No external packages or account credentials are needed for local development.

With Node 22+ and npm, run the following from the repository root. The preview command also uses Python 3.

```sh
npm test
npm run dev
```

Open [English](http://127.0.0.1:4173/en/) or [Français](http://127.0.0.1:4173/fr/). Run `npm run build` in another terminal after edits and refresh the page. Press Ctrl+C to stop the preview server.

## Build without npm

```sh
node build.mjs
node verify.mjs
node test-planner.mjs
```

Serve only the generated dist/ directory at the web root. The default build disables indexing. Without WARDENS_FORM, visitors can prepare, print and copy a request. No message is sent. Live delivery requires a verified Wardens endpoint.

- [Coverage](COVERAGE.md) lists the English and French paths and division actions.
- [Deployment](DEPLOYMENT.md) covers production builds, form configuration, checks and rollback.
