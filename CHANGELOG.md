# Changelog

## Unreleased
- Fixed: on iPad and iPhone some slideshows (4.13 linked queues and others with code beside the picture) were zoomed out to a speck, with text and boxes on top of each other. Safari reported room the code box did not use, so the box kept growing.
- New: read aloud with a natural male voice (Michael, US). The audio is made beforehand on a computer with the Kokoro speech model and stored on the server, so it sounds the same on every device. For now it covers the blocks left in "Före tentan": 10.1–10.10 hashing, 13.1–13.5 graphs and the core sorts in chapter 11. Elsewhere, and if a clip is missing, the device's own voices read as before; they are still in the voice list.
- Fixed: in dark mode a code box with language tabs (such as 4.13) could turn yellow for good, when the page loaded slowly.
- New: read aloud. The speaker button in the toolbar reads the page in English, sentence by sentence, from the first sentence on screen. The sentence being read is marked and kept in view; tap a sentence to read from there. Pause, previous/next sentence, speed (0,8–1,5×) and a choice of voice; the best natural English voice on the device is picked first. Code, exercises, slideshows, tables and the Swedish summary are skipped; simple formulas are read in words.
- Fixed: in tree exercises (6.10 BST search and others) the tree jumped to the left edge on every click and slid back.
- Fixed: on iPad an exercise could be wider than its box, so the right side of the answer and hint boxes was cut off (6.12).
- Fixed: slideshows with code and a tree (6.10 search, insert, remove, deletemax) look as OpenDSA meant them: pointers such as "rt" point at the right node, the tree sits beside or under the code instead of on it, and no slideshow turns into a long empty box or scrolls inside itself.
- Fixed: after following a link and going back, the orange progress line at the top looked dimmed until the page was reloaded.
- Fixed: on iPad, the exercise's heading with "Current score" disappeared after a right answer and stayed hidden for the rest of the exercise. Safari scrolled the exercise to the "Next question" button; the exercise and its boxes are now put back at the top straight away.
- "Före tentan" now lists every block the exam draws on, from the study plan and exam analysis: 2.6 recurrences, 3.1–3.16 algorithm analysis, 4.9–4.13 stacks and queues, 6.1–6.13, 8.3, 7.1–7.3, 10.1–10.10, 13.1–13.5 and the core of chapter 11 (11.1–11.3, 11.9–11.12, 11.14 radix sort instead of bubble and selection sort).
- The page no longer shows its own scrollbar. The orange line at the top shows how far you have read, and scrolling works as before.
- Your score in an exercise ("Poäng 3 av 5") now also shows in a small label above the exercise, which stays at the top of the screen while you work through it. The exercise's own score line is at the top of its box and scrolled out of view when you answered further down.
- Fixed: the bottom of a slideshow's picture was cut off when code and tree together were taller than OpenDSA's fixed box. The box now grows with its content.
- Fixed: in some slideshows (such as the expression tree in 6.7) the tree was drawn on top of the code. It now comes under the code, centred, and a wide code listing is zoomed to fit instead of being cut off at the right edge.
- Fixed: code in some slideshows did not load (it was requested from the wrong address).
- The contents page starts with "Före tentan", a list like the chapters below it with one row per block to read before the exam (6.1–6.13, 8.3, 7.1–7.3, 10.1–10.10, 13.1–13.5 and the core sorts in chapter 11). A row gets the same green checkmark as a section once every section in it is finished, and tapping it jumps to that chapter.
- Fixed: a tree in an exercise (such as the practice questions in 6.2) could be pushed to the right and scroll sideways inside its box, with white space on both sides. Trees are now centred and shown whole, at full size where they fit. An empty scrollbar along the exercise's edge is gone too.
- Fixed: in a long exercise (several questions in a row) the form could scroll inside its own box, so the score line at the top went out of view. The exercise box is now always as tall as its content and never scrolls by itself; only the page scrolls.
- Every page of the book ends with a summary in Swedish, under the exercises: the reader's own short summary of the section for revision, with the book's English terms in brackets. All summaries are also in `static/summaries.md`, which can be read on its own.
- Fixed: on iPad, exercises jumped around when you answered, got a wrong answer or opened hints. They changed width, zoom and position, and the answer box moved between the side and the bottom. Now the width is chosen once and only the height follows the content. The answer box is always under the task, and the "Current score" text no longer overlaps the exercise name.
- Fixed: the page could jump after a wrong answer or a hint, because the exercise moved the focus. It no longer scrolls the book page.
- Changing the text size or the column width keeps your place on the page instead of jumping to another part of it.
- Fixed: inline code in slideshows (such as `binarySearch`) showed as a black block in dark mode.
- Fixed: in the narrow column, the last lines of a slideshow's text could disappear under the picture. The text box now grows with the text.
- README: friends download the app from GitHub (Download ZIP or git clone) and update with git pull, instead of getting a zip file. A new section lets them paste one prompt into Claude Code, and step-by-step instructions for AI assistants say how to install and start the app, that the user always logs in themselves, and which files must never be touched.
- The login page shows Mac shortcuts on a Mac (⌘⇧B for the favourites bar, ⌥⌘I and ⌘R for the developer tools) and explains how to turn on Safari's developer tools. The README has step-by-step Mac instructions (Terminal, Python, unzip and start) and help for "command not found" and a busy port.
- README: a new section for friends who get the app as a zip file, on their own computer or on a server. It is written so it can also be handed to an AI assistant. The login steps and toolbar description match the new login page and icons.
- New login page. At the top it shows the status ("Inloggad", "Logga in" or "Inloggningen har gått ut") with one main button: "Till boken" when you're logged in, otherwise "Logga in med LiU". The three steps come in the right order (bookmark first) and fold away once you're logged in. Troubleshooting (cookie, manual paste, server log) is collected in a list like iOS Settings. "Glöm inloggningen" asks before it removes anything. Messages show on the page instead of in pop-ups, and on iPhone/iPad the page explains how to add the bookmark without a bookmarks bar.
- The ✓ for finished modules sits on the left of the title. Every row keeps the same left margin, so titles with and without a checkmark line up in one column.
- Fixed: finished modules got no checkmark in the table of contents. The calmer list style hid OpenDSA's green checkmark, so the reader now shows its own ✓ after finished modules.
- Highlights in slideshows and exercises use Apple's system colours instead of OpenDSA's raw yellow, light blue, pink, red and green. Each keeps its meaning (yellow = highlighted, blue = selected or being processed, red = special, green = done). The current line of pseudocode gets a blue wash with a bar on the left, like in Xcode.
- Fixed: in dark mode, highlighted code inside a slideshow got light text on a light background.
- Text is left-aligned instead of justified, so narrow columns have no gaps between words.
- Cleaner page header: the logo and chapter title on one row, without OpenDSA's own Login/Register links (the toolbar's account button replaces them) or the Show Source/About links. Section titles are no longer in capitals.
- On iPhone, slideshows and quizzes use the full screen width, so more of them is visible.
- Fixed: in dark mode a slideshow could get an orange tint, because the highlight fix also caught the slideshow box.
- The login page now matches the reader: same theme (dark by default), system font, no emoji. Long lines in the call log no longer make the page scroll sideways.
- Toolbar buttons respond on touch-down on iOS, and the reader respects Reduce motion, Reduce transparency and Increase contrast.
- Slideshows and exercises now always fit the screen, with no sideways scrolling. They are laid out at the column's width instead of a desktop width that is then shrunk, so on iPhone they show at full size (the text was about 9px before). Exercises reflow to the column and get the height of their content. Only exercises that really need more room (such as JSAV tree exercises) are zoomed out, and they are still shown whole.
- Fixed: exercise boxes had an empty white strip on the right, and on iPhone the edge-to-edge boxes were clipped at the column edge.
- The table of contents is a calm list (normal weight, not underlined, no deep indent). The empty grey box at the top and the indent before the breadcrumb line are gone.
- Text fades out softly where it scrolls under the top buttons.
- Focus timer: the digits no longer flicker each second, and the running dot stays still instead of pulsing.

## 0.8.0 – 2026-12-07
- First version in git: reverse proxy with sepia/light/dark reading themes, width toggle, original mode, shared login with a status check every 30 minutes, and a PWA manifest for the home screen.
