// node tools/check-showcase.js: every prebuilt lesson loads, has English + Bangla words for each step,
// and questions open the right lesson (and only that one)
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..', 'app'), ctx = { Board: { scenes: {} }, console }; ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="(showcase\/[^"]+)"/g)) vm.runInContext(fs.readFileSync(path.join(APP, m[1]), 'utf8'), ctx, { filename: m[1] });
const { list, match, build } = ctx.Showcase;
let bad = 0;
const fail = m => { bad++; console.log('FAIL', m); };
for (const d of list) {
  if (!ctx.Board.scenes[d.id]) fail(d.id + ': no scene');
  d.steps.forEach((s, i) => { if (!s.en || !s.bn) fail(`${d.id} step ${i + 1}: missing a language`); });
  for (const lang of ['en', 'bn']) { const l = build(d.id, lang); if (!l || l.lang !== lang || l.steps.length !== d.steps.length) fail(`${d.id}: build ${lang}`); }
}
const Q = {
  'How is DNA replicated?': 'dna-replication', 'two sum problem': 'two-sum', 'why is the sky blue': 'sky-blue', 'area of a circle': 'circle-area', 'what is a derivative': 'derivative',
  'how did world war 1 start': 'world-war-one', 'why does ice float': 'ice-floats',
  'why do we have seasons': 'seasons', 'why is summer hot': 'seasons', 'ঋতু পরিবর্তন কেন হয়': 'seasons',
  'how does the heart pump blood': 'heart', 'how does blood circulation work': 'heart', 'হৃৎপিণ্ড কীভাবে কাজ করে': 'heart',
  'what is sine and cosine': 'sine-cosine', 'explain the unit circle': 'sine-cosine', 'derivative of sin x': null, 'সাইন আর কোসাইন কী': 'sine-cosine',
  'how does a neural network learn': 'neural-network', 'how does ai learn': 'neural-network', 'নিউরাল নেটওয়ার্ক কী': 'neural-network',
  'what is recursion': 'recursion', 'how does a recursive function work': 'recursion', 'রিকার্শন কী': 'recursion',
  'what was the language movement': 'language-movement', 'why do we celebrate 21 february': 'language-movement', 'ভাষা আন্দোলন কেন হয়েছিল': 'language-movement', 'একুশে ফেব্রুয়ারি': 'language-movement',
  'how does electricity flow in a circuit': 'circuit', "what is ohm's law": 'circuit', 'বিদ্যুৎ কীভাবে চলে': 'circuit',
  "why doesn't the moon fall down": 'moon-orbit', 'why do astronauts float': 'moon-orbit', 'চাঁদ পৃথিবীতে পড়ে না কেন': 'moon-orbit',
  'how does a generator work': 'generator', 'what is electromagnetic induction': 'generator', 'জেনারেটর কীভাবে কাজ করে': 'generator',
  'why do atoms bond': 'chemical-bonds', 'ionic vs covalent bond': 'chemical-bonds', 'রাসায়নিক বন্ধন কী': 'chemical-bonds',
  'how does a battery work': 'battery', 'how do lithium ion batteries work': 'battery', 'ব্যাটারি কীভাবে কাজ করে': 'battery',
  'what is photosynthesis': 'photosynthesis', 'why are leaves green': 'photosynthesis', 'সালোকসংশ্লেষণ কী': 'photosynthesis',
  'how do nerves send signals': 'nerve-signal', 'what is an action potential': 'nerve-signal', 'স্নায়ু সংকেত কীভাবে যায়': 'nerve-signal',
  'what is mitosis': 'mitosis', 'how do cells divide': 'mitosis', 'কোষ বিভাজন কী': 'mitosis',
  'prove pythagoras theorem': 'pythagoras', 'পিথাগোরাসের উপপাদ্য': 'pythagoras', 'pythagoras with sides 5 and 12': null,
  'what is integration': 'integration', 'area under a curve': 'integration', 'integral of x^2': null, 'যোগজ কী': 'integration',
  'monty hall problem': 'monty-hall', 'মন্টি হল সমস্যা': 'monty-hall',
  'bubble sort vs merge sort': 'sorting', 'how does sorting work': 'sorting', 'সর্টিং অ্যালগরিদম': 'sorting',
  'how does the internet work': 'internet', 'how are messages sent over the internet': 'internet', 'ইন্টারনেট কীভাবে কাজ করে': 'internet',
  'supply and demand': 'supply-demand', 'why do prices go up': 'supply-demand', 'দাম কেন বাড়ে': 'supply-demand',
  'what is compound interest': 'compound-interest', 'rule of 72': 'compound-interest', 'চক্রবৃদ্ধি সুদ কী': 'compound-interest',
  'why does bangladesh flood': 'monsoon-floods', 'what is the monsoon': 'monsoon-floods', 'বাংলাদেশে বন্যা কেন হয়': 'monsoon-floods',
  'explain arrays': null, 'what is a neuron': null, 'what is a cell': null, 'write me a poem': null, 'what is gravity': null,
};
for (const [q, want] of Object.entries(Q)) { const m = match(q), got = m ? m.id : null; if (got !== want) fail(`"${q}" → ${got} (want ${want})`); }
console.log(bad ? `${bad} problem(s)` : `${list.length} lessons OK, ${Object.keys(Q).length} questions route correctly`);
process.exit(bad ? 1 : 0);
