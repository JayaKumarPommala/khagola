// Browser and server adapter. Provide the bytes of either .wasm module.
export async function createKhagola(bytes) {
  const enc = new TextEncoder(),
    dec = new TextDecoder()
  let mem
  function sumratio(a, b, x, y, end) {
    if (b <= 0n || y <= 0n || end < 0n || end > 2400000n) throw new RangeError('ratio')
    let n = a * y + x * b,
      d = b * y,
      u = n < 0n ? -n : n,
      v = d
    while (v) [u, v] = [v, u % v]
    n /= u
    d /= u
    const text = enc.encode(d === 1n ? String(n) : n + '/' + d)
    const addr = Number(end) - text.length
    if (addr < 0) throw new RangeError('ratio')
    mem.set(text, addr)
    return BigInt(addr)
  }
  const imports = { kh: { sin: Math.sin, cos: Math.cos, atan2: Math.atan2, sumratio } }
  const { instance } = await WebAssembly.instantiate(bytes, imports)
  const api = instance.exports
  mem = new Uint8Array(api.memory.buffer)
  const dv = new DataView(mem.buffer)
  function binary(input) {
    if (!(input instanceof Uint8Array) || input.length !== 256)
      throw new TypeError('expected 256 bytes')
    mem.set(input)
    const reply = new Uint8Array(1032)
    try {
      api.kernel()
      reply.set(mem.subarray(256, 1280), 8)
    } catch (e) {
      if (!api.status.value || !(e instanceof WebAssembly.RuntimeError)) throw e
      reply[0] = api.status.value
    }
    return reply
  }
  function request(input, compact = false) {
    if (!api.request) throw new Error('load kala.wasm for JSON/XML')
    const data = typeof input === 'string' ? enc.encode(input) : input
    if (!(data instanceof Uint8Array)) throw new TypeError('expected string or Uint8Array')
    if (data.length >= 65536) throw new RangeError('request exceeds 65535 bytes')
    mem.set(data, 4096)
    mem[4096 + data.length] = 0
    dv.setBigUint64(2048, BigInt(data.length), true)
    try {
      if (compact) api.chart()
      else api.request()
    } catch (e) {
      if (compact) throw new RangeError('invalid birth chart')
      if (!(e instanceof WebAssembly.RuntimeError && api.status.value)) throw e
      return mem[2064]
        ? '<response><error>Invalid request or arithmetic limit</error></response>\n'
        : '{"error":"Invalid request or arithmetic limit"}\n'
    }
    const len = Number(dv.getBigUint64(2056, true))
    if (!len || len > 2200000) throw new Error('invalid output length')
    if (compact) {
      if (len !== 20) throw new Error('invalid chart length')
      return mem.slice(200000, 200020)
    }
    return dec.decode(mem.subarray(200000, 200000 + len))
  }
  return {
    api,
    binary,
    request,
    chartBytes: (input) => request(input, true),
    vargas: v16client(api),
  }
}

// Integer degree fractions only. Endpoints are included. A decreasing pair wraps.
export function v16client(api) {
  function fraction(x) {
    if (
      !Array.isArray(x) ||
      x.length !== 2 ||
      !x.every((i) => typeof i === 'bigint' || Number.isSafeInteger(i))
    )
      throw new TypeError('pass [numerator,denominator]')
    const [n, d] = x.map(BigInt)
    if (n < 0n || d <= 0n || n > 360n * d) throw new RangeError('degrees')
    return [n, d]
  }
  function encode(left, right = left) {
    const [a, b] = fraction(left),
      [c, d] = fraction(right)
    if (a === 360n * b) throw new RangeError('start must be below 360')
    const x = (a * 504n) / b,
      y = (c * 504n) / d + (c * b < a * d ? 181440n : 0n)
    const code = Number(api.vxarc(x, y))
    return Uint8Array.of(code & 255, code >> 8)
  }
  function decode(pair) {
    if (!(pair instanceof Uint8Array) || pair.length !== 2)
      throw new TypeError('expected two bytes')
    const v = BigInt(pair[0] + pair[1] * 256)
    if (!api.vxvalid(v)) throw new RangeError('noncanonical packet')
    const bits = api.vxdecode(v)
    const status =
      pair[0] < 108
        ? 'known'
        : pair[0] >= 128
          ? 'partial'
          : ['unknown', 'not_computed', 'inhibited', 'error'][pair[0] - 108]
    return {
      status,
      signs: Array.from({ length: 16 }, (_, i) => {
        const s = Number((bits >> BigInt(i * 4)) & 15n)
        return s === 15 ? null : s
      }),
    }
  }
  const divisions = Object.freeze([1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60])
  function maskFor(...requested) {
    let m = 0
    for (const d of requested) {
      const k = divisions.indexOf(d)
      if (k < 0) throw new RangeError('unsupported Varga')
      m |= 1 << k
    }
    if (!m) throw new RangeError('empty selection')
    return m
  }
  function width(mask) {
    if (!Number.isInteger(mask) || mask < 1 || mask > 65535)
      throw new RangeError('invalid selection')
    let n = 0
    for (; mask; mask &= mask - 1) n++
    return n
  }
  function selectInto(pair, mask, out, offset = 0) {
    const n = width(mask)
    if (!(pair instanceof Uint8Array) || pair.length !== 2)
      throw new TypeError('expected two bytes')
    if (
      !(out instanceof Uint8Array) ||
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset + n > out.length
    )
      throw new RangeError('output too small')
    const first = pair[0],
      code = BigInt(first + 256 * pair[1])
    if (!api.vxvalid(code)) throw new RangeError('noncanonical packet')
    let v =
      n === 1 ? api.vxone(code, BigInt(31 - Math.clz32(mask))) : api.vxselect(code, BigInt(mask))
    for (let i = 0; i < n; i++) {
      out[offset + i] = Number(v & 15n)
      v >>= 4n
    }
    return first < 108
      ? 'known'
      : first >= 128
        ? 'partial'
        : first === 108
          ? 'unknown'
          : first === 109
            ? 'not_computed'
            : first === 110
              ? 'inhibited'
              : 'error'
  }
  function select(pair, mask) {
    const out = new Uint8Array(width(mask))
    const status = selectInto(pair, mask, out)
    return { status, signs: Array.from(out, (x) => (x === 15 ? null : x)) }
  }
  return { version: 'V16/1', encode, decode, divisions, maskFor, selectInto, select }
}
