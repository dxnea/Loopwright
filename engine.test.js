// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import test from 'node:test';
import {issues, lengthMm, route, sizes, validate} from './engine.js';

const item = (id, kind, x, y) => ({id, kind, x, y});
const link = (from, to, line) => ({from, to, line});
const project = (items = [], links = []) => ({width: 5000, depth: 4000, items, links});

test('sizes are the four nominal footprints in millimetres', () => {
  assert.deepEqual(sizes, {boiler: [600, 400], tank: [650, 650], manifold: [800, 250], pump: [350, 250]});
});

test('validate returns the original project and accepts the room and count limits', () => {
  const items = Array.from({length: 80}, (_, index) => item('p' + (index + 1), 'pump', 500, 500));
  const links = Array.from({length: 200}, (_, i) => link('p'+(1+Math.floor(i/75)), 'p'+(6+i%75), 'return'));
  const input = {...project(items, links), width: 2500, depth: 12000};
  assert.equal(validate(input), input);
  assert.throws(() => validate({...input, items: [...items, item('p81', 'tank', 0, 0)]}), /up to 80/);
  assert.throws(() => validate({...input, links: [...links, link('p2', 'p3', 'supply')]}), /up to 200/);
});

test('validate rejects invalid project, item, ID and link fields', () => {
  for (const bad of [null, [], {}, {...project(), items: null}, {...project(), links: null}, {...project(), extra: true}]) {
    assert.throws(() => validate(bad));
  }
  for (const width of [2499, 12001, 5000.5, '5000', Infinity]) {
    assert.throws(() => validate({...project(), width}), /width and depth/);
  }
  for (const id of ['p', 'p0', 'p01', 'P1', 'p1x', 'p1\n']) {
    assert.throws(() => validate(project([item(id, 'tank', 500, 500)])), /Item ID/);
  }

  const a = item('p1', 'pump', -10, 500);
  assert.equal(validate(project([a])).items[0], a);
  assert.throws(() => validate(project([a, a])), /Duplicate item ID/);
  assert.throws(() => validate(project([{...a, kind: '__proto__'}])), /Unknown item kind/);
  assert.throws(() => validate(project([{...a, x: 0.1}])), /integer millimetres/);
  assert.throws(() => validate(project([{...a, y: '500'}])), /integer millimetres/);
  assert.throws(() => validate(project([a], [link('p1', 'p2', 'supply')])), /existing item IDs/);
  assert.throws(() => validate(project([a], [link('p1', 'p1', 'hot')])), /supply or return/);
});

test('issues reports footprints outside the room and each overlap once', () => {
  const input = project([
    item('p1', 'boiler', 300, 200),
    item('p2', 'tank', 925, 325),
    item('p3', 'pump', 4925, 3940),
    item('p4', 'manifold', 4800, 3850),
  ]);
  assert.deepEqual(issues(input), [
    'p3 extends outside the room.',
    'p4 extends outside the room.',
    'p3 overlaps p4.',
  ]);
  assert.deepEqual(issues(project()), []);
  assert.deepEqual(issues(project([item('p1', 'tank', 320, 320)])), ['p1 extends outside the room.']);
});

test('route uses the correct elbow and always returns three points', () => {
  const input = project([item('p1', 'boiler', 500, 500), item('p2', 'tank', 1700, 1400), item('p3', 'pump', 500, 1000)]);
  assert.deepEqual(route(input, link('p1', 'p2', 'supply')), [[500, 500], [1700, 500], [1700, 1400]]);
  assert.deepEqual(route(input, link('p2', 'p1', 'return')), [[1700, 1400], [1700, 500], [500, 500]]);
  assert.deepEqual(route(input, link('p1', 'p3', 'supply')), [[500, 500], [500, 500], [500, 1000]]);
  assert.throws(() => route(input, link('p1', 'p99', 'return')), /existing item IDs/);
});

test('lengthMm totals Manhattan length over every link without changing the input', () => {
  const items = [item('p1', 'boiler', 500, 500), item('p2', 'manifold', 1000, 1600), item('p3', 'pump', 1000, 300)];
  const links = [link('p1', 'p2', 'supply'), link('p2', 'p1', 'return'), link('p2', 'p3', 'supply')];
  const input = project(items, links);
  const before = structuredClone(input);
  assert.equal(lengthMm(input), 4500);
  assert.equal(lengthMm(project(items)), 0);
  assert.deepEqual(input, before);
});

test('import follows editor rules and keeps exported IDs compact', () => {
  const items = [item('p1','tank',500,500),item('p2','pump',1500,500)];
  const run = link('p1','p2','supply');
  assert.throws(()=>validate(project(items,[run,run])),/Duplicate route/);
  assert.throws(()=>validate(project(items,[link('p1','p1','return')])),/different items/);
  assert.throws(()=>validate(project([item('p1234567','tank',0,0)])),/Item ID/);
  const input = project(items,[run,link('p1','p2','return')]);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(input))), input);
});
