# Standalone singles scorekeeper

## Problem statement
A scorekeeper needs to reproduce the settled board after each physical shot and see who leads without counting discs by hand.

## Requirements
1. **R1** Record the new disc and changes to existing discs for each shot.
2. **R2** Compute live singles scores from the recorded position and confirmed sunk discs.
3. **R3** Offer selectable three- and four-player placeholders without changing the singles game.
4. **R4** Provide three board mockups for comparison.
5. **R5** Make each mockup available as a switchable skin without altering game state.
6. **R6** Record invalid shots and knocked-off discs directly in the gutter, with click/tap placement and pointer dragging.
7. **R7** Identify the active player by name and disc color, preview their pending disc, and hand off a recorded turn in one action.

## Proposed design
- The browser editor accepts one new disc per turn and edits to either player's existing discs. Undo restores the prior state, including across round boundaries. (R1)
- The dependency-free `engine.js` computes scores from disc extents and the rendered rings; a flat centre shot is explicitly banked. The scorekeeper adjudicates physical contacts and fouls. Standard, untimed adult singles uses eight shots per player, alternating openers, four rounds and 2/1/0 round points. A four-round game can tie; this is not a championship playoff manager. [Source: World Crokinole Championship, Rules and Scoring](https://worldcrokinole.com/thegame.html). (R2)
- Mode selection only changes the view. (R3) The separate gallery explores three visual treatments without changing the game contract. (R4)
- The Skin selector sets the page’s `data-skin` and remembers it independently of game history. All skins style the same board geometry and controls; none calls the scoring engine. (R5)
- Drag previews and cancellations do not mutate history. A drop commits one position through the existing engine; an out-of-play position removes the disc. (R6)
- The board banner, pending-disc preview and handoff paddle derive from the current shooter. Click the paddle or press Space after recording the shot; an unfinished turn cannot be skipped. (R7)

## Caller-facing interface
Use `Skin → Night Signal`, for example, during any turn. The selector defaults to Maple Club when there is no recognized saved preference. (R5)

Open `index.html` in a browser; no server, build or dependencies are needed. The user specifies shot outcomes and positions; the game supplies the shooter, turn, and round. Coordinates are SVG units relative to the hole. With Node installed, run `node --test engine.test.js`.

```js
const {start, record, finish, totals} = require('./engine');
let game = start();
game = record(game, 'place', null, 30, 0); // new Ivory disc; ID is the zero-based turn
game = finish(game);
game = record(game, 'bank', 0); // that existing disc sank on Ebony’s shot
game = record(game, 'ditch'); // Ebony’s own new disc went out
totals(game); // [20, 0]
```
