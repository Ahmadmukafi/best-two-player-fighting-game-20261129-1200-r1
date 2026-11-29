// RUST RUMBLE — keyboard input: both fighters share one keyboard.
// P1: A/D move, W jump, S dash, F punch, G kick, H block, T special, R repair.
// P2: arrows move/jump, Down dash, K punch, L kick, ; block, P special, O repair.

const P1_KEYS = {
  KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'dash',
  KeyF: 'punch', KeyG: 'kick', KeyH: 'block', KeyT: 'special', KeyR: 'repair',
};
const P2_KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'dash',
  KeyK: 'punch', KeyL: 'kick', Semicolon: 'block', KeyP: 'special', KeyO: 'repair',
};

export function emptyInput() {
  return {
    left: false, right: false, jump: false, dash: false,
    punch: false, kick: false, block: false, special: false, repair: false,
  };
}

/** Live keyboard state for both players, with edge-triggered action keys. */
export function createKeyboard() {
  const held = new Set();
  const pressed = new Set();
  const kb = {
    attach() {
      window.addEventListener('keydown', (e) => {
        if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Space') e.preventDefault();
        if (!e.repeat) pressed.add(e.code);
        held.add(e.code);
      });
      window.addEventListener('keyup', (e) => held.delete(e.code));
      window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
    },
    /** Read this frame's input for a player and consume the edge triggers. */
    read(player) {
      const map = player === 0 ? P1_KEYS : P2_KEYS;
      const out = emptyInput();
      const edge = ['jump', 'dash', 'punch', 'kick', 'special', 'repair'];
      for (const [code, action] of Object.entries(map)) {
        // Move and block are level-triggered; the rest fire once per key press.
        out[action] = edge.includes(action) ? pressed.has(code) : held.has(code);
      }
      return out;
    },
    endFrame() { pressed.clear(); },
    /** Was Enter (rematch / start) tapped this frame? */
    enterPressed() { return pressed.has('Enter'); },
  };
  return kb;
}
