/* How alike two questions are, 0..1, judged by their meaningful words, so "why is the sky blue" finds the saved
   "what makes the sky blue?". Instant and free: no model call. Works for English and Bangla.
   Checked by tools/check-similar.js. */
(() => {
  'use strict';
  // words that only shape the question, not what it is about
  const STOP = new Set((
    'what why how when where which who whose is are was were be been am do does did the a an of to in on at for by with from into about as and or ' +
    'but if so than that this these those it its i me my we us our you your they them their can could would should will may might must please ' +
    'explain tell show teach learn understand describe give help happen happens happened make makes made cause causes caused work works ' +
    'really actually exactly simply just mean means there here some any during while ' +
    'কী কি কেন কীভাবে কিভাবে কেমন কোথায় কখন কোন কে হয় হলো হয়েছে হচ্ছে করে করা এর এবং ও আর একটি একটা এই সেই আমাকে আমায় বলো বলুন বোঝাও বুঝিয়ে দাও দিন যে তা'
  ).split(' '));
  const norm = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const words = s => norm(s).split(' ').filter(w => w && !STOP.has(w));
  const isNum = w => /^[\d০-৯]/.test(w);
  // the same word, give or take an ending: battery/batteries, replicated/replication, আকাশ/আকাশের
  const same = (a, b) => {
    if (a === b) return true;
    if (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a))) return true;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return i >= 6;
  };
  function score(q1, q2) {
    const A = words(q1), B = words(q2);
    if (!A.length || !B.length) return 0;
    // different numbers are a different problem: "radius 5" is not "radius 6"
    if (A.filter(isNum).sort().join() !== B.filter(isNum).sort().join()) return 0;
    let m = 0;
    if (Math.min(A.length, B.length) <= 2) {
      // a short topic: any order ("replication of DNA" = "DNA replication")
      const used = new Set();
      for (const a of A) { const j = B.findIndex((b, k) => !used.has(k) && same(a, b)); if (j >= 0) { used.add(j); m++; } }
    } else {
      // more words: the order matters ("sin x … cos x" is not "cos x … sin x"), so count shared words in the same order
      const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
      for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) L[i][j] = same(A[i - 1], B[j - 1]) ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
      m = L[A.length][B.length];
    }
    return 2 * m / (A.length + B.length);   // Dice: shared words over all words
  }
  const api = { score, norm };
  if (typeof module === 'object') module.exports = api; else window.Similar = api;
})();
