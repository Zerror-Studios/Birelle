/*
 * Fabric — one garment as a 2.5D Verlet cloth.
 *
 * Simulation happens in screen pixels (x right, y DOWN) with a third depth
 * axis z. The cloth is drawn with an oblique projection:
 *
 *     screenY = min(floor, y + z * OBLIQUE)
 *
 * so fabric lying on the floor with depth reads as a thin, crumpled band —
 * exactly the "pile of clothes on the ground" look. Depth also lets the
 * fabric fold over itself without stretching the artwork.
 *
 * Constraints: structural (neighbours), shear (diagonals), bend links (two apart)
 * and soft drape links (three apart). The bend pair is what makes it read as
 * fabric rather than paper: it rounds folds into broad, soft waves instead of
 * sharp grid-sized creases.
 *
 * Air: every node feels the relative wind (gusts minus its own motion). Its
 * face takes the full pressure, its surface only a light drag — the same model
 * that makes a flag flutter. So a falling piece floats down rather than
 * dropping like a board, ripples run up it, its edges lift and flap, and the
 * gusts drifting across the stage sway it, turn it and billow it unevenly.
 * Carried, it streams out behind the hand.
 *
 * Each node also gets a shade from its normal (a soft key light from the top
 * left), so folds show as gentle shadows and highlights — a piece lying flat or
 * facing the viewer keeps the artwork's own colours.
 */
import type { Bag, Bounds, Grab, GarmentAsset, Grip } from "./types";

export const OBLIQUE = 0.55;
const GRAVITY = 0.28; // px per frame² (fixed 60 Hz step)
const MAX_SPEED = 16; // px per frame — safety net only
const AIR_DRAG = 0.988;
const AIR_NORMAL = 0.12; // share of the relative wind across the face taken up per frame (pressure) at full speed…
const AIR_NORMAL_FULL = 4; // …reached at this relative wind (px per frame). Pressure grows with speed, as real drag
// does: big motions are braked hard, small ripples hardly at all, so edges keep flapping instead of creeping
const AIR_TANGENT = 0.025; // drag along the face (skin friction): a piece facing you falls at ~8 px a frame
// Gusts (px per frame) drifting across the stage, about one and a half garment widths from crest to crest
const GUST_X = 1.4; // side to side: sway
const GUST_Y = 1.2; // up and down: one side hangs back, so the piece rocks as it falls
const GUST_Z = 2; // toward and away from the viewer: billows and turns it
const GUST_FLUTTER = 3; // fine, quick turbulence toward and away from the viewer: sleeves, hem and corners flap
const GUST_SPAN = 1.5;
const REST_DRAG = 0.9; // extra damping once a piece lies on the floor
/** Constraint passes per step (Playground runs them) */
export const SOLVER_PASSES = 10;
// Stiffness is set per frame and shared out over the passes, so the cloth feels the same whatever the pass
// count (a per-pass value compounds: 0.3 over 12 passes is a rigid board)
const perPass = (k: number) => 1 - Math.pow(1 - k, 1 / SOLVER_PASSES);
const K_STRUCT = 1; // the weave doesn't stretch
const K_SHEAR = perPass(0.75); // gives a little, so folds can run on the bias, not only along the grid
const K_BEND = perPass(0.35); // soft: the piece flows in the air, yet a crease rounds over two cells
const K_DRAPE = perPass(0.1); // three apart: irons out grid-sized crumples, leaves big folds alone
// Shading: key light from the top left, in front (y is down, z toward the viewer)
const LIGHT = normalize3(-0.25, -0.7, 0.7);
const VIEW = normalize3(0, -OBLIQUE, 1);
const SHADE_AMBIENT = 0.55; // a face turned fully away from the light
const SHADE_DIFFUSE = 0.65; // so a face square to the viewer (or lying flat) shades to ~1, the artwork as photographed
const SHADE_MAX = 1.08; // folds turned into the light catch a soft highlight

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
}
const STATIC_FRICTION = 0.35; // px — slower slides than this stop dead on the floor
const KINETIC_FRICTION = 0.55;
const BAG_PUSH = 4; // px per solver pass — a piece overlapping the bag slides off it instead of jumping
const BAG_SHOVE = 0.6; // px per frame — brushing the bag's side tips a piece away, so none ends up leaning on it
const RIM_SLIDE = 4; // px per frame — a piece let go above the bag (not dropped in) slides off its top to the floor

interface FabricOptions {
  /** garment / look index */
  index: number;
  /** garment width in px */
  width: number;
  asset: GarmentAsset;
  viewW: number;
  viewH: number;
  /** horizontal centre to spawn at (random across the view if left out) */
  centerX?: number;
  /** spawn already on screen (reduced motion) */
  initial?: boolean;
}

export default class Fabric {
  readonly index: number;
  readonly asset: GarmentAsset;
  readonly cols: number;
  readonly rows: number;
  readonly n: number;

  w: number;
  h: number;
  sleeping = false;
  calm = 0;
  landedFrames = 0;
  entered = false;
  floor = Infinity;
  /** dropped into the bag: falls between its walls instead of bouncing off its body */
  bagged = false;
  /** which side of the bag this piece slides off when it lands on top: -1 left, 1 right */
  private rimSide = 1;
  /** bumps whenever the shape changes (for GPU upload) */
  version = 0;

  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  readonly px: Float32Array;
  readonly py: Float32Array;
  readonly pz: Float32Array;
  readonly u: Float32Array;
  readonly v: Float32Array;
  readonly solid: Uint8Array;
  readonly contact: Uint8Array;
  /** per-node unit normal, refreshed every step (air drag) and before drawing (shading) */
  readonly nx: Float32Array;
  readonly ny: Float32Array;
  readonly nz: Float32Array;

  readonly la: Int32Array;
  readonly lb: Int32Array;
  readonly lk: Float32Array;
  readonly rest: Float32Array;
  readonly triangles: Uint32Array;

  constructor({ index, width, asset, viewW, viewH, centerX, initial = false }: FabricOptions) {
    this.index = index;
    this.w = width;
    this.h = width * asset.aspect;
    this.asset = asset;
    this.cols = viewW < 650 ? 20 : 28;
    this.rows = this.cols;

    const C = this.cols + 1;
    const R = this.rows + 1;
    const n = C * R;
    this.n = n;
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.z = new Float32Array(n);
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pz = new Float32Array(n);
    this.u = new Float32Array(n);
    this.v = new Float32Array(n);
    this.solid = new Uint8Array(n);
    this.contact = new Uint8Array(n);
    this.nx = new Float32Array(n);
    this.ny = new Float32Array(n);
    this.nz = new Float32Array(n);

    const center = centerX ?? width * 0.65 + Math.random() * (viewW - width * 1.3);
    const top = initial ? viewH * 0.68 : -this.h - 25;
    const angle = (Math.random() - 0.5) * 0.7;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // Tossed in: a gentle tumble about both horizontal axes (radians a frame), so every piece is already
    // turning and catching the air as it appears, rather than dropping flat like a card
    const pitch = initial ? 0 : (Math.random() - 0.5) * 0.01;
    const yaw = initial ? 0 : (Math.random() - 0.5) * 0.01;
    const { alpha, maskW, maskH } = asset;

    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const i = r * C + c;
        const u = c / this.cols;
        const v = r / this.rows;
        const dx = (u - 0.5) * this.w;
        const dy = (v - 0.5) * this.h;
        const x = center + dx * cos - dy * sin;
        const y = top + dy * cos + dx * sin;
        // a soft initial ripple so the fabric starts folding as it falls
        const z = Math.sin(u * Math.PI * 2 + 0.4) * this.w * 0.075 + Math.sin(v * Math.PI * 2) * this.w * 0.045;
        this.x[i] = x;
        this.y[i] = y;
        this.z[i] = z;
        this.px[i] = x - (Math.random() - 0.5) * 0.2;
        this.py[i] = y;
        this.pz[i] = z - pitch * dy - yaw * dx;
        this.u[i] = u;
        this.v[i] = v;
        const mx = Math.min(maskW - 1, Math.round(u * (maskW - 1)));
        const my = Math.min(maskH - 1, Math.round(v * (maskH - 1)));
        // only opaque fabric collides / can be picked; clear corners just ride along
        this.solid[i] = alpha[(my * maskW + mx) * 4 + 3] > 50 ? 1 : 0;
      }
    }

    // constraints + triangles
    const la: number[] = [];
    const lb: number[] = [];
    const lk: number[] = [];
    const tris: number[] = [];
    const at = (c: number, r: number) => r * C + c;
    const link = (a: number, b: number, k: number) => {
      la.push(a);
      lb.push(b);
      lk.push(k);
    };
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const a = at(c, r);
        if (c < this.cols) link(a, at(c + 1, r), K_STRUCT);
        if (r < this.rows) link(a, at(c, r + 1), K_STRUCT);
        if (c < this.cols && r < this.rows) {
          link(a, at(c + 1, r + 1), K_SHEAR);
          link(at(c + 1, r), at(c, r + 1), K_SHEAR);
          tris.push(a, at(c + 1, r), at(c, r + 1), at(c + 1, r), at(c + 1, r + 1), at(c, r + 1));
        }
        if (c < this.cols - 1) link(a, at(c + 2, r), K_BEND);
        if (r < this.rows - 1) link(a, at(c, r + 2), K_BEND);
        if (c < this.cols - 2) link(a, at(c + 3, r), K_DRAPE);
        if (r < this.rows - 2) link(a, at(c, r + 3), K_DRAPE);
      }
    }
    this.la = Int32Array.from(la);
    this.lb = Int32Array.from(lb);
    this.lk = Float32Array.from(lk);
    this.rest = new Float32Array(la.length);
    // rest lengths come from the flat artwork (not the rippled spawn shape), so a
    // piece can lie flat without buckling and the print never stretches
    for (let j = 0; j < la.length; j++) {
      const a = la[j];
      const b = lb[j];
      this.rest[j] = Math.hypot((this.u[b] - this.u[a]) * this.w, (this.v[b] - this.v[a]) * this.h);
    }
    this.triangles = Uint32Array.from(tris);
  }

  /* --------------------------------------------------------------- utils */

  projectedY(i: number) {
    return Math.min(this.floor, this.y[i] + this.z[i] * OBLIQUE);
  }

  bounds(): Bounds {
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (let i = 0; i < this.n; i++) {
      if (!this.solid[i]) continue;
      const y = this.projectedY(i);
      if (this.x[i] < left) left = this.x[i];
      if (this.x[i] > right) right = this.x[i];
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
    return { left, right, top, bottom };
  }

  shift(dy: number) {
    for (let i = 0; i < this.n; i++) {
      this.y[i] += dy;
      this.py[i] += dy;
    }
  }

  wake() {
    this.sleeping = false;
    this.calm = 0;
    this.landedFrames = 0;
  }

  /** Smooth per-node normals from the grid (central differences), turned to face the viewer. */
  computeNormals() {
    const { x, y, z, nx, ny, nz, cols, rows } = this;
    const C = cols + 1;
    for (let r = 0; r <= rows; r++) {
      const up = (r > 0 ? r - 1 : r) * C;
      const down = (r < rows ? r + 1 : r) * C;
      for (let c = 0; c <= cols; c++) {
        const i = r * C + c;
        const left = r * C + (c > 0 ? c - 1 : c);
        const right = r * C + (c < cols ? c + 1 : c);
        const ux = x[right] - x[left];
        const uy = y[right] - y[left];
        const uz = z[right] - z[left];
        const vx = x[down + c] - x[up + c];
        const vy = y[down + c] - y[up + c];
        const vz = z[down + c] - z[up + c];
        let ax = uy * vz - uz * vy;
        let ay = uz * vx - ux * vz;
        let az = ux * vy - uy * vx;
        const l = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
        // both sides of the garment are printed: shade whichever side the viewer sees
        const s = ax * VIEW[0] + ay * VIEW[1] + az * VIEW[2] < 0 ? -1 / l : 1 / l;
        ax *= s;
        ay *= s;
        az *= s;
        nx[i] = ax;
        ny[i] = ay;
        nz[i] = az;
      }
    }
  }

  /* ----------------------------------------------------------- dynamics */

  /** `held`: this piece is in the hand (no gusts, so it hangs steady while carried). */
  integrate(time: number, reduced: boolean, held = false) {
    if (this.sleeping) return;
    const { x, y, z, px, py, pz, contact, nx, ny, nz } = this;
    const landed = this.landedFrames > 0;
    // drag ramps up the longer a piece has been down, so it eases to rest instead of popping still
    const drag = landed ? AIR_DRAG - (AIR_DRAG - REST_DRAG) * Math.min(1, this.landedFrames / 90) : AIR_DRAG;
    // No air for a piece dropped into the bag (it falls straight in) or with reduced motion; gusts only
    // while falling free, so a pile can settle and a carried piece doesn't flap in the hand
    const aero = !reduced && !this.bagged;
    const gusty = aero && !landed && !held;
    if (aero) this.computeNormals();
    const k = (Math.PI * 2) / (this.w * GUST_SPAN);
    const ph = this.index * 2.4; // each piece meets its own gusts
    for (let i = 0; i < this.n; i++) {
      let vx = (x[i] - px[i]) * drag;
      let vy = (y[i] - py[i]) * drag;
      let vz = (z[i] - pz[i]) * drag;
      if (aero && !contact[i]) {
        // the wind here and now (a still day once landed or in hand)
        let wx = 0;
        let wy = 0;
        let wz = 0;
        if (gusty) {
          const gx = x[i] * k;
          const gy = y[i] * k;
          wx = GUST_X * Math.sin(time * 1.3 + ph + gy * 0.6);
          wy = GUST_Y * Math.sin(time * 1.9 + ph * 1.3 + gx * 0.9);
          wz =
            GUST_Z * (Math.sin(time * 2.3 + ph + gx + gy * 0.5) + 0.5 * Math.sin(time * 3.7 - ph + gx * 1.8 - gy * 1.3)) +
            // two quick waves crossing: patchy, ever-changing turbulence a third of a garment across
            GUST_FLUTTER * Math.sin(time * 8.1 + ph * 1.7 + gx * 2.7 + gy * 2.2) * Math.sin(time * 5.6 - ph + gx * 1.9 - gy * 3.1);
        }
        // relative wind: pressure across the face (growing with speed), a light drag along it
        const rx = wx - vx;
        const ry = wy - vy;
        const rz = wz - vz;
        const rn = rx * nx[i] + ry * ny[i] + rz * nz[i];
        const pressure = AIR_NORMAL * Math.min(1, Math.abs(rn) / AIR_NORMAL_FULL);
        vx += pressure * rn * nx[i] + AIR_TANGENT * (rx - rn * nx[i]);
        vy += pressure * rn * ny[i] + AIR_TANGENT * (ry - rn * ny[i]);
        vz += pressure * rn * nz[i] + AIR_TANGENT * (rz - rn * nz[i]);
      }
      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
      if (speed > MAX_SPEED) {
        const s = MAX_SPEED / speed;
        vx *= s;
        vy *= s;
        vz *= s;
      }
      px[i] = x[i];
      py[i] = y[i];
      pz[i] = z[i];
      x[i] += vx;
      y[i] += vy + GRAVITY;
      z[i] += vz;
      contact[i] = 0;
    }
    this.version++;
  }

  createGrip(node: number): Grip {
    const pins: Grip["pins"] = new Map();
    const r = Math.max(10, this.w * 0.055);
    const cu = this.u[node];
    const cv = this.v[node];
    const ox = this.x[node];
    const oy = this.projectedY(node);
    const oz = this.z[node];
    const limits = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) {
      const d = Math.hypot((this.u[i] - cu) * this.w, (this.v[i] - cv) * this.h);
      limits[i] = d * 1.12;
      if ((this.solid[i] || i === node) && d <= r) {
        pins.set(i, { x: this.x[i] - ox, y: this.projectedY(i) - oy, z: this.z[i] - oz });
      }
    }
    return { pins, limits };
  }

  private pinGrip(grab: Grab) {
    for (const [i, o] of grab.grip.pins) {
      this.x[i] = grab.x + o.x;
      this.z[i] = o.z;
      this.y[i] = grab.y + o.y - o.z * OBLIQUE;
    }
  }

  solve(surface: number, viewW: number, grab: Grab | null, pass = 0, bag: Bag | null = null) {
    if (this.sleeping) return;
    const { x, y, z, px, py, pz, la, lb, lk, rest } = this;
    const held = grab?.fabric === this ? grab : null;
    const pins = held ? held.grip.pins : null;
    if (held) this.pinGrip(held);

    // sweep the links forward then backward on alternate passes so the solver
    // has no directional bias (one-way sweeps make cloth drift and skew)
    const count = la.length;
    const reverse = pass & 1;
    for (let k = 0; k < count; k++) {
      const j = reverse ? count - 1 - k : k;
      const a = la[j];
      const b = lb[j];
      const dx = x[b] - x[a];
      const dy = y[b] - y[a];
      const dz = z[b] - z[a];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
      const wa = pins && pins.has(a) ? 0 : 1;
      const wb = pins && pins.has(b) ? 0 : 1;
      const f = (((d - rest[j]) / d) * lk[j]) / (wa + wb || 1);
      x[a] += dx * f * wa;
      y[a] += dy * f * wa;
      z[a] += dz * f * wa;
      x[b] -= dx * f * wb;
      y[b] -= dy * f * wb;
      z[b] -= dz * f * wb;
    }

    // stop the hand from stretching the garment; folding is still free
    if (held && pins) {
      const { limits } = held.grip;
      for (let i = 0; i < this.n; i++) {
        if (pins.has(i)) continue;
        const dx = x[i] - held.x;
        const dy = y[i] - held.y;
        const dz = z[i];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d > limits[i]) {
          const f = limits[i] / d;
          x[i] = held.x + dx * f;
          y[i] = held.y + dy * f;
          z[i] = dz * f;
        }
      }
    }

    this.floor = surface - 1.5;
    const floor = this.floor;
    const zMax = this.w * 0.8;
    // the piece in hand is held in front of the bag, everything else bumps into it
    const box = held ? null : bag;
    // The whole piece leaves the rim one way (towards the nearer side), so it never splits over the middle
    if (box && !this.bagged) {
      let sum = 0;
      for (let i = 0; i < this.n; i++) sum += x[i];
      this.rimSide = sum / this.n < (box.left + box.right) / 2 ? -1 : 1;
    }
    if (!this.entered) {
      let inside = true;
      for (let i = 0; i < this.n; i++) {
        if (y[i] + z[i] * OBLIQUE < 2) {
          inside = false;
          break;
        }
      }
      this.entered = inside;
    }
    for (let i = 0; i < this.n; i++) {
      if (x[i] < 2) {
        x[i] = 2;
        px[i] = x[i];
      } else if (x[i] > viewW - 2) {
        x[i] = viewW - 2;
        px[i] = x[i];
      }
      if (z[i] < -zMax) z[i] = -zMax;
      else if (z[i] > zMax) z[i] = zMax;
      if (this.entered && y[i] + z[i] * OBLIQUE < 2) {
        y[i] = 2 - z[i] * OBLIQUE;
        py[i] = y[i];
      }
      // nothing is drawn in front of the floor line: a fold leaning toward the viewer is pushed back
      // in depth, so it piles up behind the line instead of being flattened onto it (which read as
      // the piece being cut off along the floor)
      const front = (floor - Math.min(y[i], floor)) / OBLIQUE;
      if (z[i] > front) {
        z[i] = front;
        pz[i] = z[i];
      }
      if (y[i] > floor) {
        y[i] = floor;
        py[i] = floor;
        // floor friction: slow slides stick, faster ones drag
        const sx = x[i] - px[i];
        const sz = z[i] - pz[i];
        if (Math.abs(sx) + Math.abs(sz) < STATIC_FRICTION) {
          px[i] = x[i];
          pz[i] = z[i];
        } else {
          px[i] = x[i] - sx * KINETIC_FRICTION;
          pz[i] = z[i] - sz * KINETIC_FRICTION;
        }
        this.contact[i] = 1;
      }
      if (box) this.collideBag(i, box);
    }
    if (held) this.pinGrip(held);
  }

  /** Below the mouth the bag body is solid from outside, and its walls hold a piece that was dropped in. */
  private collideBag(i: number, bag: Bag) {
    const { x, y, z, px, py } = this;
    const vy = Math.min(this.floor, y[i] + z[i] * OBLIQUE);
    if (vy <= bag.top) return;
    if (this.bagged) {
      if (x[i] < bag.innerLeft) {
        x[i] = bag.innerLeft;
        px[i] = x[i];
      } else if (x[i] > bag.innerRight) {
        x[i] = bag.innerRight;
        px[i] = x[i];
      }
      return;
    }
    if (x[i] <= bag.left || x[i] >= bag.right) return;
    // out the shortest way: up onto the rim (then slid off it, so nothing rests in the mouth), or off a side
    const l = x[i] - bag.left;
    const r = bag.right - x[i];
    const t = vy - bag.top;
    if (t < l && t < r) {
      y[i] -= Math.min(t, BAG_PUSH);
      py[i] = y[i];
      px[i] = x[i] - this.rimSide * RIM_SLIDE;
      this.contact[i] = 1;
    } else if (this.rimSide < 0) {
      // off a side — the same side for the whole piece; per-point "nearest side" would pull a piece that
      // straddles the middle both ways at once, and its links would hold it hanging in the mouth
      x[i] -= Math.min(l, BAG_PUSH);
      px[i] = x[i] + BAG_SHOVE;
    } else {
      x[i] += Math.min(r, BAG_PUSH);
      px[i] = x[i] - BAG_SHOVE;
    }
  }

  settle(grab: Grab | null) {
    if (this.sleeping || grab?.fabric === this) return;
    let motion = 0;
    let touching = 0;
    for (let i = 0; i < this.n; i++) {
      motion +=
        Math.abs(this.x[i] - this.px[i]) + Math.abs(this.y[i] - this.py[i]) + Math.abs(this.z[i] - this.pz[i]);
      if (this.contact[i] && this.solid[i]) touching++;
    }
    if (touching) this.landedFrames++;
    if (this.landedFrames && motion / this.n < 0.06) this.calm++;
    else this.calm = 0;
    // garments on the floor freeze once settled; picking one up wakes it
    if (this.calm > 20 || this.landedFrames > 240) {
      this.sleeping = true;
      this.px.set(this.x);
      this.py.set(this.y);
      this.pz.set(this.z);
    }
  }

  /** Softens the throw so a flick never launches the garment off screen. */
  limitRelease() {
    for (let i = 0; i < this.n; i++) {
      const vx = (this.x[i] - this.px[i]) * 0.5;
      const vy = (this.y[i] - this.py[i]) * 0.5;
      const vz = (this.z[i] - this.pz[i]) * 0.5;
      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const f = speed > 3 ? 3 / speed : 1;
      this.px[i] = this.x[i] - vx * f;
      this.py[i] = this.y[i] - vy * f;
      this.pz[i] = this.z[i] - vz * f;
    }
  }

  /** Lets go straight down with a small push (into the bag) — no sideways drift from the carry. */
  drop(push: number) {
    for (let i = 0; i < this.n; i++) {
      this.px[i] = this.x[i];
      this.py[i] = this.y[i] - push;
      this.pz[i] = this.z[i];
    }
    this.wake();
  }

  /** Rescales the garment around its centre after a viewport resize. */
  rescale(sx: number, sy: number, scale: number) {
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < this.n; i++) {
      cx += this.x[i];
      cy += this.y[i];
    }
    cx /= this.n;
    cy /= this.n;
    for (let i = 0; i < this.n; i++) {
      this.x[i] = cx * sx + (this.x[i] - cx) * scale;
      this.y[i] = cy * sy + (this.y[i] - cy) * scale;
      this.z[i] *= scale;
      this.px[i] = this.x[i];
      this.py[i] = this.y[i];
      this.pz[i] = this.z[i];
    }
    this.w *= scale;
    this.h *= scale;
    for (let j = 0; j < this.rest.length; j++) this.rest[j] *= scale;
    this.wake();
    this.version++;
  }

  /* -------------------------------------------------------------- picking */

  /** Returns the grabbed node under (qx, qy) if it lands on opaque fabric, else -1. */
  hit(qx: number, qy: number) {
    const { triangles: t, x, u, v } = this;
    const { alpha, maskW, maskH } = this.asset;
    for (let k = t.length - 3; k >= 0; k -= 3) {
      const i0 = t[k];
      const i1 = t[k + 1];
      const i2 = t[k + 2];
      const x0 = x[i0];
      const x1 = x[i1];
      const x2 = x[i2];
      const y0 = this.projectedY(i0);
      const y1 = this.projectedY(i1);
      const y2 = this.projectedY(i2);
      const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
      if (Math.abs(den) < 0.05) continue;
      const a = ((y1 - y2) * (qx - x2) + (x2 - x1) * (qy - y2)) / den;
      const b = ((y2 - y0) * (qx - x2) + (x0 - x2) * (qy - y2)) / den;
      const c = 1 - a - b;
      if (a < 0 || b < 0 || c < 0) continue;
      const tu = u[i0] * a + u[i1] * b + u[i2] * c;
      const tv = v[i0] * a + v[i1] * b + v[i2] * c;
      const ix = Math.min(maskW - 1, Math.max(0, Math.floor(tu * maskW)));
      const iy = Math.min(maskH - 1, Math.max(0, Math.floor(tv * maskH)));
      if (alpha[(iy * maskW + ix) * 4 + 3] < 70) continue;
      return a >= b && a >= c ? i0 : b >= c ? i1 : i2;
    }
    return -1;
  }

  /* ------------------------------------------------------------- drawing */

  /** Writes (screenX, screenY, depth) and a light level per node for the GPU. */
  writeVertices(out: Float32Array, shade: Float32Array) {
    const s = 1 / (this.w * 4);
    this.computeNormals();
    const { nx, ny, nz } = this;
    for (let i = 0, k = 0; i < this.n; i++, k += 3) {
      out[k] = this.x[i];
      out[k + 1] = this.projectedY(i);
      out[k + 2] = -this.z[i] * s;
      const lit = Math.max(0, nx[i] * LIGHT[0] + ny[i] * LIGHT[1] + nz[i] * LIGHT[2]);
      shade[i] = Math.min(SHADE_MAX, SHADE_AMBIENT + SHADE_DIFFUSE * lit);
    }
  }
}
