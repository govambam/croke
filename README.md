# Counter — Crokinole scorekeeper

Open **[the scoring table](index.html)** in a browser. No build, dependencies, or sign-in required. To try it on a phone on your network, serve this directory with `python3 -m http.server 8000` and open the server’s local-network address on the phone.

1. The banner names the shooter, and their disc follows the pointer. Click or tap the landing spot, or tap the gutter for an invalid shot. Use **Bank 20** for a confirmed sink.
2. Drag any displaced disc to its new position or into the gutter. Selecting a disc and then tapping its destination also works.
3. Tap the large **Next turn** paddle below the board, or press **Space** while using the board. After the sixteenth shot the same control scores the round. Undo reverses placements, removals, or handoffs.

Singles is playable; the three- and four-player selectors are placeholders. Switching modes doesn't reset the singles game. The scorekeeper decides contact and shot legality on the physical board.

Choose **Skin** above the board to switch between **Maple Club**, **Night Signal**, and **Paper League** at any point. Your position, score, and undo history stay intact. The browser remembers your skin when storage is available; a new browser starts with Maple Club. [Compare the original designs](mockups.html).

See [the scoring design and rules source](DESIGN.md) for engine details. Run `node --test engine.test.js` with Node 18 or later for the scoring tests.
