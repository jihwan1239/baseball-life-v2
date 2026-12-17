# Random Player Profile Portrait Update

Date: 2026-12-17

## What changed
- Added randomized player profile portraits for the main player.
- The portrait is now generated from a persistent profile seed, so each new career gets a different face.
- The same player keeps a consistent identity while aging through the five life stages:
  - young
  - rookie
  - prime
  - veteran
  - senior
- Variation includes face shape, hair style, hair color, skin tone, brow shape, smile, accessories, and team-colored jersey details.
- Portraits are generated as inline SVG data, so no existing image assets needed to be edited.

## Save compatibility
- New saves receive a random `look.profileSeed`.
- Old saves without `profileSeed` automatically derive one from existing player data on load.

## Asset safety
- Existing private-mode and normal-mode image assets were not modified.
- Existing player webp files were left untouched on disk.
