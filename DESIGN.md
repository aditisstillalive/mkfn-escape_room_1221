# The Unfaithful Glass — design notes

## What the judge sees
One JPEG contact sheet (cover fitted in 768x480 on top, the other shots small beneath), then a short outline of
the source (file paths, sizes, first declarations). Never the running game. So the screenshots carry the entry
and the file/function names carry criterion 5.

## Criteria checklist (in the judge's order; the first that differs decides)
1. Complete room in one frame: 2-3 locks, a clue hidden in plain sight, a keypad or dial, an inventory.
   -> Every frame: full room (real half + reflected half), 3 lock badges on the room, the device tray always
      shows the focused keypad / dial / wheels / lever, the inventory tray always visible.
2. Fun and depth: ordered clue chain, parts of the room answering each other, final lock rewards understanding.
   -> Every lock's answer comes from comparing the room with its reflection. Wrong codes crack the glass
      (+30 s) and three in a row lock the device out for 15 s.
3. Feel: instant pickup/use answer, weighty clicks and turns, hint only after a stall.
   -> Synthesised WebAudio (thunk, tick, clunk, chime, crack, drone). Pickup flies to the tray. Hint lamp
      lights only after 70 s with no progress.
4. Look: key object catches the eye second, uneasy palette, own look.
   -> Mirror frame reads first; numbered discrepancy badges + the dashed link across the glass read second.
      Bruised teal walls, sodium-ochre light, oxblood accents; the glass half cold silver-violet.
5. Structure: one job per file, named for the job.

## Cover-shot spec
Room II (The Study) mid-solve: candle lit, painting swung, safe keypad half-entered, four discrepancies
noted with numbered badges on both halves, the newest link (books: real vs glass) drawn across the mirror,
inventory holding 2 items, journal listing the glass clues, HUD with locks 1/3, clues 4/6, time, cracks.
Shots 2-4: Room I keypad after three wrong codes (cracks + SEIZED countdown), Room III after a real stall
(lamp lit, hint stamped across the glass, key bow held to combine with the stem),
Room III final moon dial with the glass lighting the positions.

## Rooms and chains
I The Vanity: lipstick writing (reads only in the glass) -> glass rug lifted -> brass key -> drawer (key lock)
  -> half note; glass clock (face turned: 10:20) -> wardrobe keypad 1020 -> half note + dial knob;
  combine notes (the note: "set left, right, left"); fit knob; glass door dial marks (1,2,3 dots at
  10,5,1) -> door dial 10-5-1 turned left, right, left (directions judged on the third set).
II The Study: ashtray match; blotter reads MOTH in the glass -> desk letter wheels -> matchbox + letter;
  combine match + matchbox -> lit match -> candle; light shows the painting's hinge -> safe;
  books pulled out in the glass, read as you stand -> safe keypad 8647 -> globe key + card;
  make the room agree with the glass (candle, hourglass, globe turned the true way) -> lever (a jam never
  says how many parts agree, so the globe cannot be brute-forced against the count).
III The Nursery: tally board (reads in the glass) "what it has that you lack": birds, dolls, moons, stars
  -> chest wheels 3124 -> key stem; glass rocking horse tipped -> key bow; combine -> winding key
  -> music box plays, the glass moon dial lights 3 marks, a flare walking across them in turn -> crank
  -> moon dial 4-11-7, left, right, left.
