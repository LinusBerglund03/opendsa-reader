# OpenDSA Reader

A reading-mode reverse proxy for the TDDD86 book on OpenDSA (www.ida.liu.se). It keeps OpenDSA's own content, images, code tabs and exercises and only restyles them, and it holds the owner's OpenDSA login so every device stays signed in.

## Layout
- `reader_proxy.py`: the whole server, Python standard library only (no dependencies). Settings are environment variables, listed at the top of the file.
- `static/`: the theme (`reader.css`, `reader.js`), the login page and the PWA manifest/icons, served under `/__reader/`.
- `Dockerfile` + `compose.yaml`: how it runs on the home server (port 8086, `./data` mounted at `/data`).
- `start.bat`: run it locally on Windows.

## Language
- Code, comments, commit messages and this file in English. UI text and `README.md` are in Swedish (the owner reads it in Swedish).

## Security
- `data/session.json` is the owner's OpenDSA login. Never commit it, print it or paste it anywhere. `.env` holds the optional basic-auth password: never commit it either.
- No household details in the repo (server IPs, hostnames, domains). Examples use `<server>` or `192.0.2.x`.
- Claude never deploys, SSHes into or writes to the home server. The owner deploys with the commands in `README.md`.

## Design
- The look is Apple-style: calm, dark mode that feels native, system fonts, restraint. For UI work use the `apple-design` skill and check both narrow (iPhone, 375px) and wide (iPad/desktop) views: slideshows (JSAV) and quiz boxes must fit fully without horizontal scrolling.
- Test locally: `python reader_proxy.py` (or the `opendsa-reader` entry in `.claude/launch.json`), then open http://localhost:8086. Book pages need a stored login; the login page works without one.

## Workflow
- Work on a branch (`feat/...`, `fix/...`, `design/...`) and open a PR to `main`. Only `main` is deployed.
- Note user-visible changes in `CHANGELOG.md` under Unreleased.
- Commit messages end with the attribution line Claude Code gives.
