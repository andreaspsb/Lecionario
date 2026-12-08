import * as assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as calendar from '../src/lib/liturgicalCalendar';
import * as dateNavigation from '../src/lib/dateNavigationCore';
import * as localDate from '../src/lib/localDate';
import { getTodayReading } from '../src/lib/todayReading';
import { parseSumarioLinks } from '../src/lib/sumarioParser';

class ElementStub {
  textContent = '';
  hidden = false;
  href = '';
  children: ElementStub[] = [];
  fields = new Map<string, ElementStub>();
  content = { cloneNode: () => new ElementStub() };
  querySelector(selector: string) {
    if (!this.fields.has(selector)) this.fields.set(selector, new ElementStub());
    return this.fields.get(selector)!;
  }
  replaceChildren() { this.children = []; }
  append(child: ElementStub) { this.children.push(child); }
}

function runPage(page: string, initialTime: string) {
  let now = initialTime;
  const elements = new Map<string, ElementStub>();
  const getElementById = (id: string) => {
    if (!elements.has(id)) elements.set(id, new ElementStub());
    return elements.get(id)!;
  };
  getElementById('sumario-links').textContent = JSON.stringify(parseSumarioLinks());
  getElementById('home-current').hidden = true;
  const events = new Map<string, () => void>();
  let destination = '';
  let tick = () => {};
  const document = { getElementById, hidden: false, addEventListener: (name: string, fn: () => void) => events.set(name, fn) };
  const source = fs.readFileSync(`src/pages/${page}.astro`, 'utf8').match(/<script>([\s\S]*?)<\/script>/)![1];
  const modules: Record<string, unknown> = {
    '../lib/todayReading': { getTodayReading: (links: dateNavigation.SumarioLinkLike[], instant = new Date(now)) => getTodayReading(links, instant) },
    '../lib/dateNavigationCore': dateNavigation,
    '../lib/liturgicalCalendar': calendar,
    '../lib/localDate': localDate,
  };
  const compiled = ts.transpileModule(source.replaceAll('import.meta.env.BASE_URL', "'/Lecionario/'"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(compiled, {
    exports: {}, require: (name: string) => { assert.ok(name in modules, name); return modules[name]; },
    document, HTMLAnchorElement: ElementStub,
    Date: class extends Date { constructor() { super(now); } },
    window: {
      location: { replace: (url: string) => { destination = url; } },
      addEventListener: (name: string, fn: () => void) => events.set(name, fn),
      setInterval: (fn: () => void) => { tick = fn; },
    },
  });
  return { getElementById, events, destination, tick: () => tick(), setTime: (value: string) => { now = value; } };
}

// Run the page scripts with a controlled clock and a minimal DOM, independently of the build date.
const today = runPage('hoje', '2026-12-08T11:00:00Z');
assert.equal(today.destination, '/Lecionario/leitura/ano-b/advento/semana-2-terca');
assert.equal(today.getElementById('today-link').href, today.destination);
const home = runPage('lecionario', '2026-12-08T02:59:59Z');
assert.equal(home.getElementById('home-reading').href, '/Lecionario/leitura/ano-b/advento/semana-2-segunda');
home.setTime('2026-12-08T03:00:00Z');
home.tick();
assert.equal(home.getElementById('home-reading').href, '/Lecionario/leitura/ano-b/advento/semana-2-terca');
assert.equal(home.getElementById('home-label').textContent, 'Hoje');
assert.equal(home.getElementById('home-upcoming').children.length, 7);
assert.equal(home.getElementById('home-current').hidden, false);
home.setTime('2026-12-09T11:00:00Z');
home.events.get('pageshow')!();
assert.equal(home.getElementById('home-reading').href, '/Lecionario/leitura/ano-b/advento/semana-2-quarta');
assert.equal(home.getElementById('home-upcoming').children.length, 7);
assert.ok(home.events.has('focus'));
assert.ok(home.events.has('visibilitychange'));
console.log('today page script tests passed');
