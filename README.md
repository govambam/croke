# Counter — Crokinole scorekeeper

Open **[the scoring table](index.html)** in a browser. No build, dependencies, or sign-in required. To try it on a phone on your network, serve this directory with `python3 -m http.server 8000` and open the server’s local-network address on the phone.

1. After each physical shot, tap the board to place the shooter's new disc, or choose **Bank 20** or **Ditch / foul**.
2. Select any disc that moved. Tap its new position, bank it, or remove it. The live totals update immediately.
3. Choose **Finish turn** to pass play. After the sixteenth shot, **Score round** records the result. The scorecard keeps raw totals separate from game points.

Singles is playable; the three- and four-player selectors are placeholders. Switching modes doesn't reset the singles game. The scorekeeper decides contact and shot legality on the physical board.

Choose **Skin** above the board to switch between **Maple Club**, **Night Signal**, and **Paper League** at any point. Your position, score, and undo history stay intact. The browser remembers your skin when storage is available; a new browser starts with Maple Club. [Compare the original designs](mockups.html).

See [the scoring design and rules source](DESIGN.md) for engine details. Run `node --test engine.test.js` with Node 18 or later for the scoring tests.
