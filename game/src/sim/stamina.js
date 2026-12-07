// TASK: stamina. Sprint drains, jogging and standing recover, pressing and
// tackling cost. Below 25 a player slows and shoots worse; at 0 sprint locks
// until 35. Rates are per second, applied per tick.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;

  LP.sim.stamina = {};
  LP.sim.stamina.updateStamina = function updateStamina(world, p, intent) {
    var moving = intent.mx !== 0 || intent.my !== 0;
    var s = p.stamina;
    if (intent.sprint && moving && !p.sprintLock) s -= T.staminaSprintDrain / 60;
    else if (moving) s += T.staminaJogGain / 60;
    else s += T.staminaIdleGain / 60;
    if (intent.press) s -= T.staminaPressDrain / 60;
    p.stamina = M.clamp(s, 0, T.staminaMax);
    if (p.stamina <= T.staminaLock) p.sprintLock = true;
    if (p.sprintLock && p.stamina >= T.staminaSprintUnlock) p.sprintLock = false;
  };
})();
