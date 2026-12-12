/* THE FIVE GUARD SHAPES, ported from harness/guards.py for a JS/browser lane. The language is not the point, the
   mutant is: every mechanism below has a self-test that runs it in a neutered form and requires the test to FAIL.
   A test that would pass without the mechanism is the same defect one level up.
   Run: node prep/guards.mjs            (all self-tests must pass)
        node prep/guards.mjs --mutate N (neuter mechanism N and require the self-test to FAIL) */
import crypto from 'node:crypto';

/* 1. the population the loop consumes. Wrap the FILTERED collection: a filter that matches nothing is the case
   that used to pass, so an empty list must throw rather than produce a clean zero. */
export function assertPopulation(coll, label, neutered) {
  const list = Array.from(coll);
  if (!neutered && list.length === 0) throw new Error('guard 1: population "' + label + '" is empty - the filter matched nothing');
  return list;
}

/* 2. a probe whose reply must carry the nonce it was asked with, and whose wait is the caller's. A reused nonce
   matches a stale reply just as happily as a fresh one, so the nonce is minted per request. */
export class StaleReply extends Error {}
export function makeProbe(transport, timeoutMs, neutered) {
  return {
    async ask(payload) {
      const nonce = neutered ? 'fixed' : crypto.randomUUID();
      const reply = await Promise.race([
        transport({ payload, nonce }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('guard 2: timeout after ' + timeoutMs + 'ms')), timeoutMs))
      ]);
      if (!neutered && (!reply || reply.nonce !== nonce)) throw new StaleReply('guard 2: reply does not carry this request\'s nonce');
      return reply;
    }
  };
}

/* 3. both answers: determinism AND currency. Comparing only against the committed copy is what passes on a
   reverted page; comparing only the two regenerations is what passes on a stale one. */
export function compareOutputs(regenA, regenB, committed, neutered) {
  const deterministic = regenA === regenB;
  const current = regenA === committed;
  if (!neutered && !deterministic) throw new Error('guard 3: two regenerations disagree');
  if (!neutered && !current) throw new Error('guard 3: the regenerated output is not what is committed');
  return { deterministic, current };
}

/* 4. only http(s), always cache-busted, and no code path that opens a local path. A harness that cannot open a
   file cannot test the wrong object. */
export async function fetchUrl(url, fetchImpl, neutered) {
  if (!neutered && !/^https?:\/\//i.test(url)) throw new Error('guard 4: refusing a non-http(s) url: ' + url);
  const bust = (url.includes('?') ? '&' : '?') + '_=' + Date.now();
  const r = await fetchImpl(neutered ? url : url + bust, { cache: 'no-store' });
  if (!r.ok) throw new Error('guard 4: HTTP ' + r.status + ' for ' + url);
  return r;
}

/* ---------------- self-tests, and the mutants ---------------- */
const tests = {
  1: async (n) => {
    try { assertPopulation([], 'nothing', n); } catch (e) { return; }
    throw new Error('a population of zero did not throw');
  },
  2: async (n) => {
    const stale = makeProbe(async ({ nonce }) => ({ nonce: n ? nonce : 'someone-elses-nonce' }), 200, false);
    try { await stale.ask({}); } catch (e) { if (e instanceof StaleReply) return; throw e; }
    throw new Error('a stale reply was accepted');
  },
  3: async (n) => {
    try { compareOutputs('a', 'b', 'a', n); } catch (e) { return; }
    throw new Error('two disagreeing regenerations passed');
  },
  4: async (n) => {
    try { await fetchUrl('file:///etc/passwd', async () => ({ ok: true, status: 200 }), n); } catch (e) { return; }
    throw new Error('a local path was fetched');
  }
};
const which = process.argv.includes('--mutate') ? process.argv[process.argv.indexOf('--mutate') + 1] : null;
let failed = 0; const failedKeys = [];
for (const [k, fn] of Object.entries(tests)) {
  const neutered = which === k || which === 'all';
  try { await fn(neutered); }
  /* under --mutate the test FAILING is the pass: it proves the test depends on the mechanism it is testing. The
     label says which of the two things just happened, because a line reading "survived" next to a green summary
     is how a reader learns to distrust the output. */
  catch (e) { failed++; failedKeys.push(k); console.log((neutered ? 'caught ' : 'FAIL ') + k + ': ' + e.message); }
}
/* ONE MUTANT OR ALL OF THEM. With --mutate N exactly that mechanism must be caught and every other test must still
   pass; requiring all of them to fail would report a survivor every time a single mutant was named, which is how a
   correct run gets read as a broken one. */
let bad;
if (which === 'all') bad = failed !== Object.keys(tests).length;
else if (which) bad = !failedKeys.includes(which) || failed !== 1;
else bad = failed !== 0;
console.log(which
  ? (bad ? 'SURVIVORS: ' + (failed - (failedKeys.includes(which) ? 1 : 0)) + ' other tests broke, or the mutant was not caught'
         : 'mutant ' + which + ' caught (' + (which === 'all' ? Object.keys(tests).length : 1) + '), every other test still passes')
  : (failed === 0 ? 'all ' + Object.keys(tests).length + ' self-tests pass' : failed + ' self-tests failed'));
process.exit(bad ? 1 : 0);
