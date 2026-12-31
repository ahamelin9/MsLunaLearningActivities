# OPS — Housekeeping (anytime)

### OPS-11 · A first cloud session (parked)
Task · P2 · M
- **Why:** the rest of OPS-10, parked by Alex on 2026-10-17: the cloud set-up was taking time away from building the app, and he hasn't needed to work away from the Mac yet. OPS-10 left the groundwork in the repo (one Chrome helper, the boards as pictures, `CLAUDE.md`, the backlog's **Git** section, the `voice-queue` skill, `docs/cloud-sessions.md`). Pick this up only if Alex wants to work from claude.ai/code.
- **How:**
  - **Claude's notes into the repo, done another way (2026-12-30, Alex's OK):** the general rules from the Mac's memory are in the skills and the design docs, with nothing personal, so a cloud session has them. The rest stays on the Mac: the repo is public.
  - **The cloud environment, ready since OPS-27 (2026-12-30):** a session installs its own packages and emoji font as it starts, and finds the Chrome that comes with it. A fresh copy of the repo passed lint, build and its hooks on the Mac; a real cloud session is still to try. Alex sets up nothing, except allowing `huggingface.co` if Luna's voice should render there.
  - **The first run:** that page's "The first cloud session" steps, noting in its table how review sheets reach Alex and whether `voice:render` reaches the model.
- **Complete when:**
  - a cloud session passes `npm run lint` and `kit-check.mjs`, runs `ui:shots` with the emoji drawn, and a review sheet reaches Alex;
  - `docs/cloud-sessions.md` says which way the review sheet came and whether the voice model was reachable.
