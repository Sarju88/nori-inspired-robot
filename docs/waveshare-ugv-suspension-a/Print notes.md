# Waveshare UGV Suspension (A) — printable replacement brackets

Source: Waveshare's official STEP model for the UGV Suspension (A)
(files.waveshare.com/wiki/UGV-Suspension-(A)/UGV_Suspension_(A)_STEP.zip),
split into its three machined parts and exported as STL. Dimensions match the
drawing: 62 x 47 x 20 mm assembly, Ø12 motor bore, M4 chassis mounting.

## Files

- `ugv_suspension_A_upper_bracket.stl` — 62 x 20 x 18 mm. The top piece that
  bolts to the chassis (2x M4 into the T-nuts) and seats the top of both springs.
- `ugv_suspension_A_lower_bracket.stl` — 62 x 22 x 16 mm. The bottom piece with
  the Ø12 DDSM115 axle bore; seats the bottom of both springs.
- `ugv_suspension_A_clamp_plate.stl` — 29.8 x 12.4 x 5.5 mm. The small plate
  under the motor bore, held by 4 screws.

Print only the piece that broke. Reuse the original springs, guide rods, rod
nuts, T-nuts, and all screws — those are steel and not worth printing.

Orientation is already set in each STL:
- Upper bracket: flat top face on the bed, spring seats facing up.
- Lower bracket: motor bore axis vertical, so the Ø12 bore prints round.
- Clamp plate: flat on the bed.

## PETG-GF print settings

- Dry the filament first; use a hardened-steel nozzle (glass fiber is abrasive).
- 0.2 mm layers, 6-8 walls, 40-60% gyroid infill (clamp plate: 100% is fine, it's tiny).
- Supports: upper bracket — the two horizontal M4 holes may want light support
  or just bridge; lower bracket — the horizontal guide-rod holes at each end may
  sag slightly, support or drill them out after; clamp plate — none.
- Brim if your bed adhesion is marginal; these are small, stiff parts.

## Fit notes

- Printed holes come out ~0.1-0.3 mm undersize. Expect to ream/sand the Ø12
  motor bore and possibly drill the M4 and guide-rod holes to final size.
- The lower bracket mesh had one planar face that failed to triangulate in the
  source CAD; it was patched flat (0.00 mm deviation) and the STL is watertight.

## Strength caveat

The original is CNC 6061 aluminium rated 7.5 kg per corner. A PETG-GF print is
a temporary stand-in, not an equal: derate the load, avoid shock loads, and
inspect the spring seats and motor clamp for cracking or creep after each run
until the metal replacement arrives.
