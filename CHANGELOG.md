# Changelog

## Unreleased
- Text is left-aligned instead of justified, so narrow columns have no gaps between words.
- Cleaner page header: the logo and chapter title on one row, without OpenDSA's own Login/Register links (the toolbar's account button replaces them) or the Show Source/About links. Section titles are no longer in capitals.
- On iPhone, slideshows and quizzes use the full screen width, so more of them is visible.
- Fixed: in dark mode a slideshow could get an orange tint, because the highlight fix also caught the slideshow box.
- The login page now matches the reader: same theme (dark by default), system font, no emoji. Long lines in the call log no longer make the page scroll sideways.
- Toolbar buttons respond on touch-down on iOS, and the reader respects Reduce motion, Reduce transparency and Increase contrast.

## 0.8.0 – 2026-12-07
- First version in git: reverse proxy with sepia/light/dark reading themes, width toggle, original mode, shared login with a status check every 30 minutes, and a PWA manifest for the home screen.
