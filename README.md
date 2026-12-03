# Monsterpatch Survivors — Web Test

Play at https://mpsurvivors.gamingwithgoose.com/ when GitHub Pages and DNS are configured. No account or installation required. This is a mobile/desktop browser test build of Survivors v0.8 (development source 8f93e5b). Original Monsterpatch game assets belong to their respective creators; this is a fan project.

Use WASD/arrow keys, a controller, or drag on the playfield on touch devices. Landscape orientation is recommended. Save & Return to Title preserves a run; Options on the title screen provides Export Save and Import Save. Browser storage is per origin/browser/device. Clearing site data or private browsing may remove saves; export backups before switching devices or domains. No cloud sync yet. The site makes no save-server requests.

Deployment: GitHub Pages, main branch, root directory; custom domain is configured by CNAME. Source includes only the playable web build, not the desktop launcher or local saves. Music is compressed to MP3 for web delivery. Future updates should preserve existing browser save keys.

Before publishing a new web release, run stamp-web-build.bat and commit index.html and version.json along with the changed files. The versioned script URLs refresh cached code, and the title screen offers an update when a newer version is detected. Browser saves are not cleared; active runs are never forcibly reloaded. GitHub Pages/CDN propagation can still delay detection.
