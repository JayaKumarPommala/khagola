// Build-only V16/1 contract. Derive the union independently of the seven lanes.
'use strict'
const assert = require('node:assert/strict')
const ticks = 15120
const D = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60]
const source = require('node:fs').readFileSync('src/varga.kha', 'utf8').replace(/\s+/g, ' ')
const divs = source.match(/map vxdivisor\s+-> vdi vdi 8 lt if (\d+) else (\d+) end/)
assert(divs, 'Review the division encoding for this version')
assert.deepEqual(
  D.map((_, i) => Number((BigInt(divs[1 + (i >> 3)]) >> BigInt(6 * (i & 7))) & 63n)),
  D
)
const cuts = new Set([0, ticks])
for (const d of D) {
  if (d === 30) continue
  assert.equal(ticks % d, 0)
  for (let i = 0; i < d; i++) cuts.add((ticks * i) / d)
}
for (const g of [5, 10, 12, 18, 20, 25]) cuts.add(g * 504)
const list = [...cuts].sort((a, b) => a - b)
assert.equal(list.length, 151)
let gap = ticks
const grid = [252, 336, 378, 560, 630, 945, 2160]
const scale = [33289, 24967, 22193, 14980, 13316, 8877, 3884]
const counts = Array(9).fill(0)
for (let i = 0; i < 150; i++) {
  const x = list[i],
    y = list[i + 1],
    p = Math.floor(x / 1680)
  counts[p]++
  gap = Math.min(gap, y - x)
  const t = (x * 35507 + 262143) >> 18
  assert.equal(t, Math.ceil((x * 2048) / ticks))
  assert(t * ticks >= x * 2048 && t * ticks < y * 2048)
  const b = (p * 3641 + 15) >> 4
  assert.equal(b, Math.ceil((p * 2048) / 9))
  assert(t >= b && t - b < 228)
  for (let a = x; a < y; a++) {
    let min = 65535
    for (let k = 0; k < 7; k++) {
      const distance = (a - ((a * scale[k]) >>> 23) * grid[k]) & 65535
      min = Math.min(min, distance)
    }
    assert.equal(a - min, x)
  }
}
assert.deepEqual(counts, [16, 17, 18, 16, 16, 16, 18, 17, 16])
assert(gap * 2048 > ticks)
assert.equal(gap, 14)
for (let q = 0; q < 108; q++) assert.equal((q * 57) >> 9, Math.floor(q / 9))
const m = 9297159013150n,
  d = 125000000n,
  two64 = 1n << 64n
const excess = m * d - 63n * two64
assert(excess >= 0n && excess * 360000000000n < two64)
console.log(
  'V16/1 passed. 150 cells per sign, minimum gap 14 ticks, every reciprocal and representative verified.'
)
