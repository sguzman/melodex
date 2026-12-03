# Creative iteration

1. Choose a campaign and a precise creative intent (emotion, trajectory, narrative role, intended use).
2. Compose a small batch of 3–5 original sketches with distinct hypotheses, or one controlled variation family. Use the next unused MDX identifier; never recycle IDs. Derivatives get their own ID and optional parent_id; increment revision only when updating the same piece. Preserve old revisions in Git.
3. Describe the hypothesis and provenance in metadata. Encode tracks as [start beat, duration beats, MIDI pitch, velocity]. Set a GM program and an approximate preview patch. No copied melodies, samples, or third-party assets without recorded permission.
4. Run node --test tools/test.mjs and node tools/render.mjs. Review generated MIDI/WAV; automated checks establish structural validity, not musical quality. Publish source changes; the site updates automatically when Pages is enabled.
5. Batch human listening: record emotional fit, usefulness, musicality (1–5 each), free-form comments, and decision. Only the human can mark a sketch approved. Store actual evaluations in review; do not fabricate feedback. Keep failed experiments, mark archived if useful.
6. Update STATE.md with actual verification and next task; stop at the campaign's acceptance criterion.

## Status vocabulary

sketch → reviewed → refine or approved; archived is retained but not active. Human evaluation is optional for mechanical experiments, mandatory for promotion. No auto-generated subjective ratings.

## Ontology maintenance

Use emotion tags for intended affect, ordered trajectory for changes over time, narrative functions for use within content, and form for scope. Add terms only for a demonstrated gap; document meaning and migration in the commit. Do not classify genre unless it becomes useful. The controlled vocabulary is deliberately small.

## Production boundary

WAV previews are mono 22.05 kHz; a final release should use better instruments, stereo 44.1/48 kHz rendering and a human mix review. MIDI can be re-rendered in a DAW or FluidSynth with a licensed SoundFont. For external AI audio, retain prompts, model/version, generation settings and rights information; do not force it into MIDI.
