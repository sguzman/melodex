# Melodex

An original, AI-assisted music laboratory and soundtrack index. Explore musical emotions, narrative functions, and emotional transitions; preserve editable scores, audition them, and export MIDI or WAV for creative projects.

- [Listening library](https://sguzman.github.io/melodex/) (requires Pages activation)
- [Iteration protocol](WORKFLOW.md) · [Campaign roadmap](CAMPAIGNS.md) · [Agent instructions](AGENTS.md) · [Current state](STATE.md)

## Run locally

```sh
nix develop
node --test tools/test.mjs
node tools/render.mjs
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000. No npm or external music assets. The CLI writes MIDI and 22.05 kHz mono WAV previews to build/ (ignored); the browser renders on demand. These are synthetic sketch-quality previews, not final productions. The MIDI file uses General MIDI program numbers for external instruments; browser patches are approximate, not General MIDI samples.

## Source of truth

`docs/catalog.json` stores versioned metadata and explicit note events in beats. `docs/ontology.json` defines controlled vocabulary. `docs/core.mjs` validates and renders both MIDI and WAV; browser and CLI share the same implementation. Keep future lossless masters outside Git history; add references when needed. Existing MIT license retained; separate composition licensing is not yet designated.
