// Layrys: the engine modules of site/ are scripts of their own. This checks that they only use the browser, each other, and the functions build.py hands over (SHARED),
// that no name is declared twice or already taken by the browser.   npm i --no-save acorn eslint-scope ; node tools/scope.js
const fs = require('fs'), path = require('path'), acorn = require('acorn'), es = require('eslint-scope'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), build = fs.readFileSync(path.join(root, 'build.py'), 'utf8'), list = re => JSON.parse(build.match(re)[1]);
const files = list(/for f in (\[.*?\])/s), engine = list(/^ENGINE = (\[.*?\])/ms), shared = list(/^SHARED = (\[.*?\])/ms); let bad = 0; const say = t => { bad++; console.log('FAIL', t); };
const read = f => { const g = es.analyze(acorn.parse(fs.readFileSync(path.join(root, 'src', f), 'utf8'), { ecmaVersion: 2023, ranges: true }), { ecmaVersion: 2023 }).globalScope; return { f, names: g.variables.filter(v => v.defs.length).map(v => v.name), uses: new Set(g.through.map(t => t.identifier.name)) }; };
(async () => {
  const all = files.map(read), own = new Map(); for (const m of all) for (const n of m.names) { if (own.has(n)) say(`${n} : déclaré dans ${own.get(n)} et ${m.f}`); own.set(n, m.f); }
  const used = new Set(); for (const m of all) if (engine.includes(m.f)) for (const n of m.uses) if (own.has(n) && !engine.includes(own.get(n))) { used.add(n); if (!shared.includes(n)) say(`${m.f} utilise ${n}, qui est dans ${own.get(n)}`); }
  for (const n of shared) if (!used.has(n)) say(`${n} est partagé pour rien`);
  const b = await chromium.launch(), p = await b.newPage(), names = [...own].filter(([, f]) => engine.includes(f)).map(([n]) => n).concat(shared); for (const n of await p.evaluate(N => N.filter(n => n in window), names)) say(`${n} : nom déjà pris par le navigateur`); await b.close();
  console.log(bad ? bad + ' en défaut' : `ok   ${engine.length} modules du moteur, ${names.length} noms, ${shared.length} fonctions partagées`); process.exit(bad ? 1 : 0);
})();
