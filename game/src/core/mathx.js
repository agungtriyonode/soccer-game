// TASK: small vector and angle helpers shared by sim and render.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var M = LP.core.mathx = {};

  M.clamp = function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  M.lerp = function lerp(a, b, t) { return a + (b - a) * t; };
  M.dist = function dist(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  };
  M.angleTo = function angleTo(x1, y1, x2, y2) { return Math.atan2(y2 - y1, x2 - x1); };
  M.angleDiff = function angleDiff(a, b) {
    var d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  };
  M.deg = function deg(radians) { return radians * 180 / Math.PI; };
  M.rad = function rad(degrees) { return degrees * Math.PI / 180; };
  M.len = function len(x, y) { return Math.sqrt(x * x + y * y); };
})();
