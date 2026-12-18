// SPDX-License-Identifier: MIT

export const sizes = Object.freeze({
  boiler: Object.freeze([600, 400]),
  tank: Object.freeze([650, 650]),
  manifold: Object.freeze([800, 250]),
  pump: Object.freeze([350, 250]),
});

function hasFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(field => Object.hasOwn(value, field));
}

const roomDimension = value => Number.isInteger(value) && value >= 2500 && value <= 12000;
const itemId = value => typeof value === 'string' && /^p[1-9][0-9]{0,5}$/.test(value);

function checkLink(link, items) {
  if (!hasFields(link, ['from', 'to', 'line'])) throw new TypeError('Expected a link with from, to, and line.');
  if (link.line !== 'supply' && link.line !== 'return') throw new TypeError('Link line must be supply or return.');
  if (link.from === link.to) throw new TypeError('Connect two different items.');
  if (!items.has(link.from) || !items.has(link.to)) throw new TypeError('Link endpoints must reference existing item IDs.');
}

function checkedItems(project) {
  if (!hasFields(project, ['width', 'depth', 'items', 'links'])) {
    throw new TypeError('Expected a project with width, depth, items, and links.');
  }
  if (!roomDimension(project.width) || !roomDimension(project.depth)) {
    throw new RangeError('Room width and depth must be integers from 2500 to 12000 mm.');
  }
  if (!Array.isArray(project.items) || project.items.length > 80) throw new RangeError('Expected an array of up to 80 items.');
  if (!Array.isArray(project.links) || project.links.length > 200) throw new RangeError('Expected an array of up to 200 links.');

  const items = new Map();
  for (const item of project.items) {
    if (!hasFields(item, ['id', 'kind', 'x', 'y'])) throw new TypeError('Expected an item with id, kind, x, and y.');
    if (!itemId(item.id)) throw new TypeError('Item ID must start with p and one to six digits with no leading zero.');
    if (items.has(item.id)) throw new TypeError('Duplicate item ID: ' + item.id);
    if (typeof item.kind !== 'string' || !Object.hasOwn(sizes, item.kind)) throw new TypeError('Unknown item kind.');
    if (!Number.isSafeInteger(item.x) || !Number.isSafeInteger(item.y)) {
      throw new TypeError('Item centers must be integer millimetres.');
    }
    items.set(item.id, item);
  }
  const routes = new Set();
  for (const link of project.links) {
    checkLink(link, items);
    const key = [link.from, link.to, link.line].join('/');
    if (routes.has(key)) throw new TypeError('Duplicate route.');
    routes.add(key);
  }
  return items;
}

export function validate(project) {
  checkedItems(project);
  return project;
}

function bounds({id, kind, x, y}) {
  const [width, depth] = sizes[kind];
  return {id, left: x - width / 2, right: x + width / 2, top: y - depth / 2, bottom: y + depth / 2};
}

export function issues(project) {
  validate(project);
  const items = project.items.map(bounds);
  const messages = [];
  for (const item of items) {
    if (item.left < 0 || item.top < 0 || item.right > project.width || item.bottom > project.depth) {
      messages.push(item.id + ' extends outside the room.');
    }
  }
  for (let i = 0; i < items.length; i++) {
    const a = items[i];
    for (let j = i + 1; j < items.length; j++) {
      const b = items[j];
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
        messages.push(a.id + ' overlaps ' + b.id + '.');
      }
    }
  }
  return messages;
}

export function route(project, link) {
  const items = checkedItems(project);
  checkLink(link, items);
  const from = items.get(link.from);
  const to = items.get(link.to);
  const turn = link.line === 'supply' ? [to.x, from.y] : [from.x, to.y];
  return [[from.x, from.y], turn, [to.x, to.y]];
}

// Count each orthogonal run once. Elevation and fittings are outside this sketch.
export function lengthMm(project) {
  const items = checkedItems(project);
  let length = 0;
  for (const link of project.links) {
    const from = items.get(link.from);
    const to = items.get(link.to);
    length += Math.abs(from.x - to.x) + Math.abs(from.y - to.y);
  }
  return length;
}
