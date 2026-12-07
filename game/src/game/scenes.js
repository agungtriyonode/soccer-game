// TASK: scene flow outside the sim. Title waits for Enter or a click,
// full time waits for R, Enter or a click to rematch. Sounds fire on the
// transitions the player causes.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var SC = LP.game.scenes = {};

  SC.update = function update(world, input) {
    if (world.phase === 'title') {
      var clicks = input.takeClicks();
      if (input.consumePressed(LP.core.KEYMAP.start) || clicks.length > 0) {
        LP.audio.synth.ensure();
        LP.audio.synth.whistle(false);
        LP.sim.rules.kickoff(world, 0);
      }
      return;
    }
    if (world.phase === 'fulltime') {
      var clicks2 = input.takeClicks();
      if (input.consumePressed(LP.core.KEYMAP.restart) ||
          input.consumePressed(LP.core.KEYMAP.start) || clicks2.length > 0) {
        LP.audio.synth.click();
        LP.sim.match.restartMatch(world);
      }
      return;
    }
    input.takeClicks();
  };
})();
