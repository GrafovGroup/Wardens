# Wardens.ca

Canadian English and Québec French static website. The homepage uses the Command & Control design. The source includes the artwork, local fonts and bilingual service, industry and planning content.

## Build and verify

Use Node 22 or newer. No package installation is needed.

```sh
node build.mjs
node verify.mjs
```

Serve only the generated dist directory at a web root with directory indexes. The default build is a non-indexable preview. Project planning and printable checklists work in the browser. No form data is collected. See DEPLOYMENT.md for release checks.
