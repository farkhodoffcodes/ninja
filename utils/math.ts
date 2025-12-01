import { Vector2 } from '../types';

export const distance = (p1: Vector2, p2: Vector2) => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

export const randomRange = (min: number, max: number) => {
  return Math.random() * (max - min) + min;
};

// Line segment to Point distance squared (optimized for collision)
export const distToSegmentSquared = (p: Vector2, v: Vector2, w: Vector2) => {
  const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
  if (l2 === 0) return (p.x - v.x) ** 2 + (p.y - v.y) ** 2;
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return (p.x - (v.x + t * (w.x - v.x))) ** 2 + (p.y - (v.y + t * (w.y - v.y))) ** 2;
};

export const lineIntersectsCircle = (p1: Vector2, p2: Vector2, circle: { x: number; y: number; radius: number }) => {
  const distSq = distToSegmentSquared(circle, p1, p2);
  return distSq < circle.radius * circle.radius;
};

export const normalize = (v: Vector2): Vector2 => {
  const len = Math.sqrt(v.x * v.x + v.y * v.y);
  return len === 0 ? { x: 0, y: 0 } : { x: v.x / len, y: v.y / len };
};