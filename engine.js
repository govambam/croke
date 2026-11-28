/** Pure singles scoring for the board editor. Coordinates are relative to the hole. */
const Singles = (() => {
  const board = Object.freeze({ rings: [64, 128, 192], disc: 8, ink: 1, shots: 16, rounds: 4 });
  /** Value of a resting, non-sunk disc; touching the ink earns the lower value. */
  function value(x, y) {
    const edge = Math.hypot(x, y) + board.disc + board.ink / 2;
    const index = board.rings.findIndex(radius => edge < radius - 1e-9);
    return [15, 10, 5][index] || 0;
  }
  /** New game; the round opener alternates, starting with player 0. */
  function start() { return { results: [], turn: 0, discs: [], bank: [0, 0], entered: false }; }
  /** Zero-based owner of this turn's new disc. */
  function shooter(game) { return (game.results.length + game.turn) % 2; }
  /** Current raw scores, including sunk discs already removed from the board. */
  function totals(game) {
    const scores = game.bank.map(count => 20 * count);
    for (const disc of game.discs) scores[disc.owner] += value(disc.x, disc.y);
    return scores;
  }
  /** Record a new or previously placed disc's outcome: 'place', 'bank' or 'ditch'. */
  function record(game, outcome, id = null, x = 0, y = 0) {
    if (game.results.length >= board.rounds || game.turn >= board.shots) throw Error('Round is closed.');
    const existing = game.discs.find(disc => disc.id === id);
    if (id !== null && !existing) throw Error('Select a disc on the board.');
    if (!existing && game.entered) throw Error('This shot is entered. Select an existing disc or finish the turn.');
    if (!['place','bank','ditch'].includes(outcome) || !Number.isFinite(x) || !Number.isFinite(y)) throw Error('Invalid outcome.');
    const owner = existing ? existing.owner : shooter(game);
    const discs = game.discs.filter(disc => disc !== existing);
    const bank = [...game.bank];
    if (outcome === 'bank') bank[owner]++;
    if (outcome === 'place' && value(x,y)) discs.push({id: existing ? id : game.turn, owner, x, y});
    return {...game, discs, bank, entered: game.entered || !existing};
  }
  /** Lock the shot and, after the sixteenth shot, award points and start a clean round. */
  function finish(game) {
    if (!game.entered || game.results.length >= board.rounds) throw Error('Record the shot first.');
    if (game.turn + 1 < board.shots) return {...game, entered: false, turn: game.turn + 1};
    const raw = totals(game);
    const points = raw[0] === raw[1] ? [1,1] : raw[0] > raw[1] ? [2,0] : [0,2];
    return {...start(), results: [...game.results, {raw, points, bank: [...game.bank]}]};
  }
  return Object.freeze({board, value, start, shooter, totals, record, finish});
})();
if (typeof module !== 'undefined') module.exports = Singles;
