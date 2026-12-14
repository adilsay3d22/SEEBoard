// node tools/check-similar.js: the saved-lesson matcher opens the right lesson for reworded questions, and not for different ones
const { score } = require('../app/similar.js');
const MATCH = 0.8;   // the threshold app.js uses
const same = [
  ['Why is the sky blue?', 'what makes the sky blue'],
  ['Why is the sky blue?', 'explain why the sky is blue'],
  ['Why is the sky blue?', 'why is the sky blue during the day'],
  ['How is DNA replicated?', 'how does dna replication work'],
  ['How do batteries work?', 'how does a battery work'],
  ['What caused World War 1?', 'how did world war 1 start'],
  ['Why is the derivative of sin x equal to cos x?', 'WHY is the derivative of sin(x) equal to cos(x)'],
  ['আকাশ কেন নীল?', 'আকাশ নীল কেন হয়'],
  ['How is DNA replicated?', 'how does the replication of DNA happen'],
  ['Why does ice float?', 'why does ice float on water'],
];
const different = [
  ['Why is the sky blue?', 'why is the ocean blue'],
  ['How does a battery work?', 'how does a battery charge'],
  ['Derivative of sin x', 'derivative of cos x'],
  ['Area of a circle with radius 5', 'area of a circle with radius 6'],
  ['What is photosynthesis?', 'what is a photon'],
  ['How is DNA replicated?', 'how is RNA made'],
  ['Why is the derivative of sin x equal to cos x?', 'why is the derivative of cos x equal to minus sin x'],
  ['Convert Celsius to Fahrenheit', 'convert Fahrenheit to Celsius'],
];
let bad = 0;
for (const [a, b] of same) if (score(a, b) < MATCH) { bad++; console.log('should match:', a, '|', b, score(a, b).toFixed(2)); }
for (const [a, b] of different) if (score(a, b) >= MATCH) { bad++; console.log('should NOT match:', a, '|', b, score(a, b).toFixed(2)); }
console.log(bad ? `${bad} failed` : `all ${same.length + different.length} checks pass`);
process.exit(bad ? 1 : 0);
