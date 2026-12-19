// V16/1 chart readers. One request is ten [q,r] pairs.
// Caller-owned disjoint input, output, and status buffers. Discard all outputs on rejection.
export function readers(api, v, withTable = false) {
  if (v.version !== 'V16/1') throw new RangeError('expected V16/1')
  const selections = [
    [32, [5]],
    [37, [0, 2, 5]],
    [65535, Array.from({ length: 16 }, (_, i) => i)],
  ]
  const statusNames = ['known', 'partial', 'unknown', 'not_computed', 'inhibited', 'error']
  function validate(input, out, state, n) {
    if (
      !(input instanceof Uint8Array) ||
      input.length !== 20 ||
      !(out instanceof Uint8Array) ||
      out.length < 10 * n ||
      !(state instanceof Uint8Array) ||
      state.length < 10 ||
      input.buffer === out.buffer ||
      input.buffer === state.buffer ||
      out.buffer === state.buffer
    )
      throw new RangeError('separate chart, sign and status buffers required')
  }
  // Optional test comparator. Each of the twelve signs shares the same 150 cuts.
  const rows = withTable ? new Uint8Array(1800 * 16) : null
  const map = withTable ? new Uint8Array(9 * 228).fill(255) : null
  if (withTable) {
    const cuts = new Set([5, 10, 12, 18, 20, 25].map((x) => 504 * x))
    for (const d of v.divisions) if (d !== 30) for (let j = 0; j < d; j++) cuts.add((15120 * j) / d)
    const ticks = [...cuts].sort((a, b) => a - b)
    if (ticks.length !== 150) throw Error('cut set changed')
    for (let s = 0; s < 12; s++)
      for (let j = 0; j < 150; j++) {
        const pair = v.encode([s * 15120 + ticks[j], 504])
        const k = (pair[0] - s * 9) * 228 + pair[1]
        if (
          pair[0] < s * 9 ||
          pair[0] >= s * 9 + 9 ||
          pair[1] >= 228 ||
          (s === 0 ? map[k] !== 255 : map[k] !== j)
        )
          throw Error('nonuniform or duplicate canonical cell')
        map[k] = j
        v.selectInto(pair, 65535, rows, 16 * (150 * s + j))
      }
  }
  return selections.map(([mask, cols]) => {
    const n = cols.length,
      bigmask = BigInt(mask)
    function reference(input, out, state) {
      validate(input, out, state, n)
      for (let i = 0; i < 10; i++)
        state[i] = statusNames.indexOf(
          v.selectInto(input.subarray(2 * i, 2 * i + 2), mask, out, i * n)
        )
    }
    // Share the Khagola arithmetic and move only packed signs over the WASM boundary. Unpack at most two 32-bit halves in JS.
    function emit(q, r, out, k) {
      const code = BigInt(q + 256 * r)
      if (!api.vxvalid(code)) throw new RangeError('noncanonical V16/1')
      const bits =
        n === 16 ? api.vxdecode(code) : n === 1 ? api.vxone(code, 5n) : api.vxselect(code, bigmask)
      let w = Number(BigInt.asUintN(32, bits))
      for (let j = 0; j < Math.min(8, n); j++, w >>>= 4) out[k + j] = w & 15
      if (n === 16) {
        w = Number(bits >> 32n)
        for (let j = 8; j < 16; j++, w >>>= 4) out[k + j] = w & 15
      }
      return q < 108 ? 0 : q >= 128 ? 1 : q - 106
    }
    function formula(input, out, state) {
      validate(input, out, state, n)
      for (let i = 0; i < 10; i++) state[i] = emit(input[i * 2], input[i * 2 + 1], out, i * n)
    }
    function lookup(input, out, state) {
      validate(input, out, state, n)
      for (let i = 0; i < 10; i++) {
        const q = input[2 * i],
          r = input[2 * i + 1],
          k = i * n
        if (q >= 108) {
          state[i] = emit(q, r, out, k)
          continue
        }
        const s = (q / 9) | 0,
          local = map[(q - 9 * s) * 228 + r]
        if (r >= 228 || local === 255) throw new RangeError('noncanonical V16/1')
        const start = 16 * (s * 150 + local)
        state[i] = 0
        for (let j = 0; j < n; j++) out[k + j] = rows[start + cols[j]]
      }
    }
    return { mask, cols, reference, formula, ...(withTable ? { lookup } : {}) }
  })
}
