// First-time players land straight in a short training night. One prompt at a time, a key and
// a word or two, and the next one appears the moment the move is done.
import { Save } from './save.js';

const STEPS = [
  { id: 'run', word: 'RUN', d: ['W'], t: ['◐ STICK'], done: (g, s) => s.dist > 8 },
  { id: 'jump', word: 'JUMP THE GAP', d: ['SPACE'], t: ['LEAP'], done: (g, s) => s.onRoof(1) || s.onRoof(2) },
  { id: 'flip', word: 'FLIP', d: ['SPACE', 'SPACE'], t: ['LEAP', 'LEAP'], sub: 'in the air', done: (g, s) => g.tally.flips >= 1 || s.onRoof(2) },
  { id: 'takedown', word: 'TAKE HIM DOWN', d: ['CLICK'], t: ['STRIKE'], sub: 'from behind', done: (g, s) => g.tally.takedowns >= 1 || s.onRoof(3) },
  { id: 'steal', word: 'GRAB THE LOOT', icon: '◆', done: (g) => g.mission.done },
  { id: 'escape', word: 'RUN TO THE KITE', icon: '▲', done: () => false },
];

export class Tutorial {
  constructor(game) {
    this.game = game;
    this.el = document.getElementById('coach');
    this.active = false;
    document.getElementById('coach-skip').addEventListener('click', (e) => { e.stopPropagation(); this.skip(); });
  }

  start() {
    // first prompt comes in once the TRAINING banner has cleared, so they never stack on a phone
    this.active = true; this.i = -1; this.dist = 0; this.last = null; this.wait = 1.9; this.pending = true; this.seen = [];
    this.el.classList.add('hidden');
  }
  stop() { this.active = false; this.el.classList.add('hidden'); }
  skip() {
    Save.data.tutorialDone = true; Save.save();
    this.stop();
    this.game.ui.toast('Training skipped. The job is yours');
  }
  finish() { Save.data.tutorialDone = true; Save.save(); this.stop(); }

  onRoof(i) {
    const p = this.game.player, pe = this.game.world.path[i];
    if (!pe || !p.grounded) return false;
    const b = pe.b;
    return p.pos.x > b.x0 - 1 && p.pos.x < b.x1 + 1 && p.pos.z > b.z0 - 1 && p.pos.z < b.z1 + 1 && p.pos.y > 2;
  }

  next() {
    this.i++;
    const st = STEPS[this.i];
    if (!st) return this.stop();
    this.el.classList.remove('hidden');
    const touch = this.game.input.touch;
    const keys = st.icon ? [`<b class="ico">${st.icon}</b>`] : (touch ? st.t : st.d).map((k) => `<kbd>${k}</kbd>`);
    this.el.querySelector('.keys').innerHTML = keys.join('<i>+</i>');
    this.el.querySelector('.word').textContent = st.word;
    this.el.querySelector('.sub').textContent = st.sub || '';
    this.el.querySelector('.dots').innerHTML = STEPS.map((_, k) => `<i class="${k < this.i ? 'ok' : k === this.i ? 'on' : ''}"></i>`).join('');
    this.el.classList.remove('done');
    this.el.style.animation = 'none'; void this.el.offsetWidth; this.el.style.animation = '';
  }

  update(dt) {
    if (!this.active) return;
    const g = this.game, p = g.player;
    if (this.last) this.dist += Math.hypot(p.pos.x - this.last.x, p.pos.z - this.last.z);
    this.last = { x: p.pos.x, z: p.pos.z };
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0 && this.pending) { this.pending = false; this.next(); } return; }
    const st = STEPS[this.i];
    if (st && st.done(g, this)) {
      // a little reward for every lesson, then the next prompt (game time, so pausing waits too)
      this.el.classList.add('done');
      g.audio.checkpoint();
      g.run.koban += 5;
      g.ui.stylePop('Lesson', 5, true);
      this.wait = 0.65; this.pending = true;
      this.seen.push(st.id);
    }
  }
}
