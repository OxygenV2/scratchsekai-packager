# ScratchSekai Packager

A TurboWarp Packager fork with the runtime used by ScratchSekai's November 8, 2026 Packager build, kept stable for repeatable exports.

Planned site: https://oxygenv2.github.io/scratchsekai-packager/

## Runtime baseline

The source baseline is TurboWarp/packager commit [`d690225b9f326c98be617a51c7c65f76758048ee`](https://github.com/TurboWarp/packager/commit/d690225b9f326c98be617a51c7c65f76758048ee), dated November 8, 2026. This is Packager 3.14.0 plus the source fixes available on that date.

The runtime is locked in both `package.json` and `package-lock.json`:

| Library | Exact baseline |
| --- | --- |
| scratch-vm | `f26ff67e951258a84d25cad3acaf8804eb202318` |
| scratch-render | `430b44fbff2040198ce526b05bae4f59f4e530ce` |
| scratch-audio | `dc47bf3bc177289531ed8a4fb616fed895dc303a` |
| @turbowarp/scratch-storage | `2.0.0` |
| @turbowarp/scratch-svg-renderer | `1.1.0` |

`runtime-profile.json` records these values. CI rejects accidental changes to the profile or lockfile. Runtime dependency updates are manual; Dependabot ignores these five components.

This baseline registers custom-font CSS without waiting for the browser's font-loading promises before project startup. A regression test ensures project loading completes even if the native font-loading promise never settles, while both custom fonts remain registered.

## Building and hosting

The GitHub Actions deployment workflow installs dependencies, checks the runtime pins, runs the font regression and upstream Packager tests, and builds both the static website and a downloadable `standalone.html`. All installation and compilation happen on GitHub's runner. Using the hosted site or standalone Packager requires no local development setup.

GitHub Pages must use **GitHub Actions** as its build source. Deployment accepts `master` or the compatibility branch `scratchsekai-nov08`. The generated website uses relative runtime paths, including when hosted under `/scratchsekai-packager/`.

The original source license and notices are retained. The upstream README is also preserved as [UPSTREAM-README.md](UPSTREAM-README.md).

---

## Upstream project

# TurboWarp Packager

https://packager.turbowarp.org/

Converts Scratch projects into HTML files, zip archives, or executable programs for Windows, macOS, and Linux.

## Development

Install dependencies:

```
npm ci
```

Start in development mode:

```
npm start
```

Then visit http://localhost:8947. Manually refresh to see changes.

Packaged projects generated while in development mode should not be distributed. Instead, you should run a production build to significantly reduce file size of both the website and the packager.

```
npm run build-prod
```

Output will be located in the `dist` folder.

The general layout of `src` is:

 - packager: The code that downloads and packages projects.
 - p4: The Svelte website for the packager. "p4" is the name that the packager uses internally to refer to itself.
 - scaffolding: A minimal Scratch project player. Handles most of the boring details of running Scratch projects like handling mouse inputs.
 - common: Some files used by both scaffolding and the packager.
 - addons: Optional addons such as gamepad support or pointerlock.
 - locales: Translations. en.json contains the original English messages. The other languages are translated by volunteers and imported by an automated script. ([you can help](https://docs.turbowarp.org/translate))
 - build: Various build-time scripts such as webpack plugins and loaders.

## Tips for forks

We strive to make the packager easy to fork, even for mods that aren't based on TurboWarp. Reading this section, at least the first half, should make it much easier to do so.

### Packages

If you want to change the scratch-vm/scratch-render/scratch-audio/scratch-storage/etc. used, this is simple:

 - `npm install` or `npm link` your package. The package name does not matter.
 - Update src/scaffolding/scratch-libraries.js to import the packages with the name you have. (some of our packages are prefixed with `@turbowarp/` while others are still just `scratch-vm` -- just make sure they match yours)

Then just rebuild. You can even install a vanilla scratch-vm and all core functionality will still work (but optional features such as interpolation, high quality pen, stage size, etc. may not work)

Note that npm is a very buggy piece of software and our dependency tree is very large. Occasionally you might get errors about missing dependencies, which should go away if you run `npm install`.

### Deployment

The packager is deployed as a simple static website. You can host it anywhere by just copying the `dist` folder after a build.

We use GitHub Actions and GitHub Pages to manage our deployment. If you want to do this too:

 - Fork the repository on GitHub and push your changes.
 - Go to your fork's settings on GitHub and enable GitHub Pages with the source set to GitHub Actions.
 - Go to the "Actions" tab and enable GitHub Actions if it isn't already enabled.
 - Push commits to the "master" branch.
 - In a few minutes, your site will automatically be built and deployed to GitHub Pages.

### Branding

We ask that you at least take a moment to rename the website by editting `src/packager/brand.js` with your own app name, links, etc.

### Large files

Large files such as NW.js, Electron, and WKWebView executables are stored on an external server outside of this repository. While we aren't actively removing old files (the server still serves files unused since November 2020), we can't promise they will exist forever. The packager uses a secure checksum to validate these downloads. Forks are free to use our servers, but it's easy to setup your own if you'd prefer (it's just a static file server; see `src/packager/large-assets.js` for more information).

### Service worker

Set the environment variable `ENABLE_SERVICE_WORKER` to `1` to enable service worker for offline support (experimental, not 100% reliable). This is not recommended in development. Our GitHub Actions deploy script uses this by default.

## Standalone builds

The packager supports generating "standalone builds" that are single HTML files containing the entire packager. Large files such as Electron binaries will still be downloaded from a remote server as needed. You can download prebuilt standalone builds from [our GitHub releases](https://github.com/TurboWarp/packager/releases). These can be useful if our website is blocked or you don't have a reliable internet connection. Note that standalone builds do not contain an update checker, so do check on your own occasionally.

To make a production standalone build locally:

```
npm run build-standalone-prod
```

The build outputs to `dist/standalone.html`.

## Node.js module and API

See [node-api-docs/README.md](node-api-docs/README.md) for Node.js API documentation.

To build the Node.js module locally:

```
npm run build-node-prod
```

## License

<!-- Make sure to also update COPYRIGHT_NOTICE in src/packager/brand.js -->

Copyright (C) 2021-2024 Thomas Weber

This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
