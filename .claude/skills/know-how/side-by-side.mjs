// Runs a long check's parts at the same time, each in a Chrome of its own, and
// prints what each found as one report (OPS-27). For a check whose parts don't
// need each other's screens.
//
//   import { partOf, sideBySide } from './side-by-side.mjs';
//   if (!partOf()) {                       // the whole check: start each part
//     const { ok, tallies } = await sideBySide(['start', 'long'], { atOnce: 2 });
//     …                                    // steps that need every part's tally
//     process.exit(ok ? 0 : 1);
//   }
//   if (partOf('start')) { … }             // `only=start` runs one part by hand
//   console.log(`TALLY ${JSON.stringify(…)}`);  // what a part hands back, not printed
//
// Give its row in scripts/check.mjs `cores: <atOnce>`, so a run doesn't
// overload the Mac.
import { spawn } from 'node:child_process';

const only = process.argv.find(a => a.startsWith('only='))?.slice(5).split(',');
/** Whether this run is (or includes) a part; with no name, whether it's a run of parts at all. */
export const partOf = name => (name ? Boolean(only?.includes(name)) : Boolean(only));

/** Runs this same script once a part, `atOnce` at a time; { ok, tallies } when all are done. */
export async function sideBySide(parts, { atOnce = parts.length } = {}) {
  const queue = [...parts], tallies = [];
  let ok = true;
  await Promise.all(Array.from({ length: Math.min(atOnce, queue.length) }, async () => {
    while (queue.length) {
      const part = queue.shift(), t0 = Date.now();
      const { code, out } = await new Promise(resolve => {
        const p = spawn(process.execPath, [...process.argv.slice(1), `only=${part}`]);
        let out = '';
        for (const s of [p.stdout, p.stderr]) s.on('data', d => { out += d; });
        p.on('close', code => resolve({ code, out }));
      });
      if (code !== 0) ok = false;
      const lines = out.trimEnd().split('\n');
      for (const l of lines) if (l.startsWith('TALLY ')) tallies.push(JSON.parse(l.slice(6)));
      console.log(`\n=== ${part} (${Math.round((Date.now() - t0) / 1000)}s)\n${lines.filter(l => !l.startsWith('TALLY ')).join('\n')}`);
      // a part that broke before its first ❌ still says so
      if (code !== 0 && !/^\s*❌/m.test(out)) console.log(`❌ ${part}: stopped early (exit ${code})`);
    }
  }));
  return { ok, tallies };
}
