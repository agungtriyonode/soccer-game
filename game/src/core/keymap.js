// TASK: key bindings. L is sprint (never Shift: Sticky Keys), J pass,
// K shoot / hold-to-press while defending, Space switch player, R restart.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  LP.core.KEYMAP = {
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    pass: 'KeyJ',
    shoot: 'KeyK',
    sprint: 'KeyL',
    switchPlayer: 'Space',
    restart: 'KeyR',
    start: 'Enter'
  };

  // Reads the current move vector from the keymap (normalised, -1..1 per axis).
  LP.core.readMove = function readMove(input) {
    var x = 0, y = 0;
    var K = LP.core.KEYMAP;
    for (var i = 0; i < K.left.length; i++) if (input.isDown(K.left[i])) x -= 1;
    for (var j = 0; j < K.right.length; j++) if (input.isDown(K.right[j])) x += 1;
    for (var k = 0; k < K.up.length; k++) if (input.isDown(K.up[k])) y -= 1;
    for (var m = 0; m < K.down.length; m++) if (input.isDown(K.down[m])) y += 1;
    if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
    return { x: x, y: y };
  };
})();
