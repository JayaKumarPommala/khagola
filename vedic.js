export const revision = "9eb0aff7ab1d1fdb5d16cccb7d1e24763b1dcb61"
;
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

;
export function mount() {
;
document.documentElement.dataset.revision = revision
;
const css = document.createElement("style")
;
css.textContent = "body {\n  font: 16px system-ui;\n  background: #faf8f2;\n  color: #334155;\n  max-width: 900px;\n  margin: auto;\n  padding: 20px;\n}\nsection {\n  background: white;\n  padding: 18px;\n  border: 1px solid #ddd;\n  border-radius: 14px;\n  margin: 12px 0;\n}\nform {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 12px;\n}\nlabel {\n  display: grid;\n  gap: 4px;\n}\ninput,\nselect,\nbutton {\n  padding: 8px;\n  font: inherit;\n}\nsvg {\n  width: 100%;\n  max-width: 680px;\n  display: block;\n  margin: auto;\n}\npre {\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\nbutton {\n  background: #dae8df;\n  color: #263e35;\n  border: 1px solid #aab8b0;\n}\n#kc {\n  border-top: 4px solid #367566;\n}\n#kc h2 {\n  margin: 0 0 8px;\n}\n#kc small {\n  display: block;\n  color: #53646b;\n  line-height: 1.55;\n}\n#kcgrid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));\n  gap: 10px;\n  margin: 16px 0;\n}\n#kcgrid div {\n  background: #edf5f1;\n  border-radius: 9px;\n  padding: 13px;\n  overflow-wrap: anywhere;\n}\n#kcgrid strong {\n  display: block;\n  font-size: 1.17rem;\n  color: #174d43;\n  margin: 5px 0;\n}\n#kcread {\n  line-height: 1.55;\n  white-space: pre-line;\n}\n#kc select,\n#kc input {\n  min-width: 0;\n  max-width: 100%;\n}\n#kc details {\n  margin: 0.65rem 0;\n  padding: 0.75rem;\n  border-radius: 9px;\n  background: #f6f8f6;\n  overflow-wrap: anywhere;\n}\n#kc summary {\n  font-weight: 600;\n  cursor: pointer;\n  color: #174d43;\n}\n#kc details div {\n  white-space: pre-line;\n  line-height: 1.6;\n  margin-top: 0.6rem;\n}\n#kc label {\n  margin-top: 10px;\n}\n#kctime button {\n  margin-top: 10px;\n}\n@media (max-width: 550px) {\n  body {\n    padding: 8px;\n  }\n  form {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  input,\n  select {\n    min-width: 0;\n  }\n}\n\n* {\n  box-sizing: border-box;\n}\nbody {\n  max-width: none;\n  padding: 0;\n  background: #f7f7fb;\n  color: #25243f;\n  font:\n    16px/1.55 system-ui,\n    sans-serif;\n}\nh1,\nh2,\n.brand {\n  font:\n    normal 42px/1.13 Georgia,\n    serif;\n  letter-spacing: -0.035em;\n  margin: 0;\n}\nh2 {\n  font-size: 29px;\n  margin: 30px 0 15px;\n}\n.wrap {\n  width: min(1120px, 92%);\n  margin: auto;\n}\nheader {\n  background: white;\n  border-bottom: 1px solid #e4e3ed;\n}\n.bar,\n.brand,\nbutton,\n.intro,\n.when,\nnav,\n#periods,\n#ranges,\n#anchors {\n  display: flex;\n  align-items: center;\n}\n.bar,\n.intro {\n  justify-content: space-between;\n}\n.brand {\n  font-size: 26px;\n  gap: 9px;\n}\n.bar {\n  min-height: 78px;\n}\nbutton,\ninput,\nselect {\n  color: inherit;\n  border: 1px solid #dcdbe8;\n  border-radius: 9px;\n  background: white;\n  min-width: 0;\n  max-width: 100%;\n  padding: 10px 14px;\n  font: 500 14px system-ui;\n}\nbutton {\n  gap: 9px;\n  cursor: pointer;\n  justify-content: center;\n}\nbutton:hover {\n  background: #f1eefc;\n  color: #503692;\n}\nimg {\n  width: 17px;\n  height: 17px;\n}\nnav,\n#ranges {\n  padding: 4px;\n  background: #efeff6;\n  border-radius: 11px;\n}\nnav button,\n#ranges button {\n  background: none;\n  border: none;\n  flex: 1;\n  padding: 9px 22px;\n  color: #626379;\n}\nbutton[aria-pressed='true'] {\n  background: white !important;\n  color: #58409c !important;\n  box-shadow: 0 1px 5px #211c451f;\n}\n.intro {\n  margin: 37px 0 23px;\n  gap: 15px;\n}\n#profile,\n.notes,\nfooter,\nsmall,\n#zone {\n  color: #66687d;\n  font-size: 14px;\n}\n#profile {\n  margin-top: 9px;\n}\n#profile b {\n  background: #ebe6fb;\n  color: #594595;\n  padding: 4px 9px;\n  border-radius: 6px;\n  font-weight: 600;\n  margin-right: 8px;\n  font-size: 12px;\n}\n.when {\n  gap: 8px;\n}\n#today {\n  border: none;\n  color: #59439c;\n  background: none;\n}\narticle {\n  display: grid;\n  grid-template-columns: 1.55fr 1fr;\n  align-items: center;\n  position: relative;\n  overflow: hidden;\n  background:\n    radial-gradient(ellipse at 80% 54%, #594a87, transparent 50%),\n    linear-gradient(115deg, #1c1a3e, #32285d);\n  color: white;\n  border-radius: 23px;\n  isolation: isolate;\n}\narticle:before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  background:\n    radial-gradient(#ffffff80 0.8px, transparent 1px) 0 0/67px 83px,\n    radial-gradient(#ffda9b99 1px, transparent 1.4px) 13px 12px/113px 93px;\n  mask-image: linear-gradient(90deg, transparent 18%, black);\n}\n.story {\n  padding: 36px 0 36px 44px;\n}\n.eyebrow {\n  letter-spacing: 0.16em;\n  font-size: 12px;\n  color: #f4d399;\n  font-weight: 650;\n  text-transform: uppercase;\n}\narticle h2 {\n  font-size: clamp(34px, 4vw, 51px);\n  margin: 15px 0 8px;\n}\narticle p {\n  color: #dfdcef;\n  max-width: 490px;\n  margin: 0 0 23px;\n  font-size: 17px;\n}\n#periods {\n  border-top: 1px solid #ffffff38;\n  gap: 12%;\n  padding-top: 17px;\n}\n#periods span,\n#periods small {\n  display: block;\n  color: #ded9ee;\n  font-size: 13px;\n}\n#periods strong {\n  font: 25px Georgia;\n  display: block;\n  margin: 4px 0;\n}\n#dial {\n  width: 100%;\n  max-width: 347px;\n}\n#lotus {\n  width: 42px;\n  margin: 0;\n}\n.columns {\n  display: grid;\n  grid-template-columns: 1.05fr 1fr;\n  gap: 28px;\n}\n.columns > div {\n  min-width: 0;\n}\n.panel,\ndialog {\n  background: white;\n  border: 1px solid #e6e5ee;\n  border-radius: 17px;\n  padding: 8px 22px;\n}\n.panel details + details {\n  border-top: 1px solid #eeedf3;\n}\nsummary {\n  cursor: pointer;\n}\n#areas summary {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  padding: 14px 0;\n  font-size: 16px;\n  font-weight: 600;\n}\nsummary::-webkit-details-marker {\n  display: none;\n}\n#areas summary:after {\n  content: '';\n  background: url(icons/chevron-down.svg) center/18px no-repeat;\n  width: 18px;\n  height: 18px;\n  margin-left: auto;\n  opacity: 0.55;\n}\n#areas details[open] summary:after {\n  transform: rotate(180deg);\n}\n#areas img,\n#anchors img {\n  width: 38px;\n  height: 38px;\n  padding: 9px;\n  background: #eee9fd;\n  border-radius: 50%;\n}\n#areas details:nth-child(2) img {\n  background: #def3ee;\n}\n#areas details:nth-child(3) img {\n  background: #fbe7ed;\n}\n#areas details:nth-child(4) img {\n  background: #fbefdb;\n}\n#areas details:nth-child(5) img {\n  background: #e4eefb;\n}\n#areas p {\n  margin: 0 0 12px 52px;\n  color: #514c69;\n  font-size: 15px;\n}\n#areas small {\n  display: block;\n  margin: 2px 0 0;\n  font-size: 13px;\n  font-weight: 400;\n}\n#ranges {\n  margin: 13px 0 18px;\n}\n#ranges button {\n  padding: 9px 2px;\n  font-size: 13px;\n}\n#events {\n  max-height: 330px;\n  overflow: auto;\n  padding: 3px 10px 8px;\n}\n#events div {\n  position: relative;\n  padding: 0 0 21px 22px;\n  border-left: 1px solid #dad4eb;\n}\n#events div:before {\n  content: '';\n  position: absolute;\n  left: -5px;\n  top: 6px;\n  border-radius: 50%;\n  background: #8367bf;\n  width: 9px;\n  height: 9px;\n  box-shadow: 0 0 0 4px #efeafb;\n}\n#events div:last-child {\n  border: 0;\n}\n#events b,\n#events small {\n  display: block;\n}\n#events b {\n  font-weight: 600;\n}\n#events span {\n  font-size: 13px;\n  color: #644da1;\n}\n#anchors {\n  align-items: flex-start;\n  padding: 22px;\n  gap: 22px;\n}\n#anchors div {\n  flex: 1;\n}\n#anchors b,\n#anchors small {\n  display: block;\n}\n#anchors img {\n  margin-bottom: 6px;\n}\n.notes,\nfooter {\n  padding: 22px 0;\n}\nfooter {\n  border-top: 1px solid #e0dfeb;\n  font-size: 13px;\n}\n#research {\n  margin: 24px auto;\n  max-width: 900px;\n  overflow-wrap: anywhere;\n}\n#research label {\n  margin: 5px 0;\n}\ndialog {\n  width: min(430px, 94vw);\n  padding: 20px 25px;\n  color: inherit;\n}\ndialog::backdrop {\n  background: #18113988;\n}\n#entry {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n  font-size: 14px;\n}\n#entry h2 {\n  margin: 0;\n}\n#entry .bar {\n  min-height: 48px;\n}\n#entry input {\n  width: 100%;\n}\n#entry label {\n  min-width: 0;\n}\n#save {\n  background: #523e8d;\n  color: white;\n  padding: 14px;\n}\n#matches {\n  max-height: 155px;\n  overflow: auto;\n}\n#matches button {\n  width: 100%;\n  justify-content: flex-start;\n  text-align: left;\n  border: 0;\n}\n#warning,\n#err {\n  color: #9c3045;\n  margin: 0;\n}\n#message:not(:empty) {\n  padding: 20px;\n  background: white;\n  margin-bottom: 20px;\n  border-radius: 12px;\n}\n@media (max-width: 800px) {\n  .columns {\n    grid-template-columns: 1fr;\n    gap: 0;\n  }\n  .story {\n    padding: 28px 0 28px 25px;\n  }\n  #periods {\n    gap: 6%;\n  }\n  .intro {\n    align-items: start;\n    flex-direction: column;\n    margin: 23px 0 15px;\n  }\n  header .bar {\n    flex-wrap: wrap;\n    padding: 12px 0;\n    gap: 10px;\n  }\n  nav {\n    order: 3;\n    width: 100%;\n  }\n  #anchors {\n    flex-direction: column;\n  }\n  h1 {\n    font-size: 36px;\n  }\n}\n@media (max-width: 620px) {\n  article {\n    display: flex;\n    flex-direction: column;\n  }\n  .story {\n    padding: 25px 21px 0;\n    width: 100%;\n  }\n  #dial {\n    width: 226px;\n  }\n  article p {\n    font-size: 15px;\n  }\n  .brand {\n    font-size: 22px;\n    gap: 4px;\n  }\n  #lotus {\n    width: 32px;\n  }\n  #edit {\n    padding: 8px;\n    font-size: 13px;\n  }\n  .panel {\n    padding: 6px 14px;\n  }\n  #areas summary {\n    gap: 9px;\n  }\n  #areas p {\n    margin-left: 0;\n  }\n  #profile {\n    line-height: 2;\n  }\n  #periods small {\n    font-size: 12px;\n  }\n  #periods {\n    justify-content: space-between;\n  }\n  #ranges button {\n    font-size: 12px;\n  }\n  #anchors {\n    padding: 17px;\n  }\n  #research h1 {\n    font-size: 30px;\n  }\n}\n#readingCards {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 15px;\n  align-items: start;\n  margin-top: 16px;\n}\n#readingCards > div {\n  background: white;\n  border: 1px solid #e6e5ee;\n  padding: 20px;\n  border-radius: 16px;\n  overflow-wrap: anywhere;\n}\n#readingCards h3 {\n  font:\n    23px Georgia,\n    serif;\n  margin: 7px 0;\n}\n#readingCards p {\n  font-size: 15px;\n  margin: 12px 0;\n  color: #474461;\n}\n.proof summary,\n.verse a {\n  font-size: 14px;\n  color: #58409c;\n  font-weight: 600;\n}\n.verse {\n  border-top: 1px solid #eeeaf6;\n  padding: 10px 0;\n}\n.verse span {\n  display: block;\n  font-size: 19px;\n  color: #41336e;\n}\n.verse small {\n  display: block;\n}\n#windowNote {\n  color: #575574;\n  font-size: 14px;\n}\n.natalrefs {\n  margin-left: 52px;\n}\n#areas summary span {\n  min-width: 0;\n}\n@media (max-width: 900px) {\n  #readingCards {\n    grid-template-columns: 1fr;\n  }\n  .natalrefs {\n    margin: 0;\n  }\n}\n.guide,\n.timing,\n.fineBox p {\n  font-size: 14px;\n  color: #5a5772;\n}\n.timing {\n  padding: 12px;\n  background: #f6f4fc;\n  border-radius: 10px;\n}\n.fineBox {\n  margin-top: 24px;\n  padding: 17px 21px;\n}\n.fineBox > summary {\n  color: #503692;\n  font-weight: 600;\n}\n#finer {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr));\n  gap: 14px;\n  overflow-wrap: anywhere;\n}\n#finer .proof {\n  grid-column: 1/-1;\n}\n#frameValue {\n  align-self: center;\n}\n#areas summary small {\n  line-height: 1.5;\n}\n#audit {\n  max-width: 100%;\n  padding: 22px 26px;\n  line-height: 1.65;\n  overflow-wrap: anywhere;\n}\n#audit h2 {\n  margin-top: 0;\n}\n#audit p,\n#audit dd {\n  font-size: 15px;\n  color: #4b4863;\n  max-width: 82ch;\n}\n#audit details {\n  border-top: 1px solid #e9e6f0;\n  padding: 13px 0;\n}\n#audit summary,\n#audit dt {\n  font-weight: 600;\n}\n#audit dt {\n  margin-top: 14px;\n}\n#audit dd {\n  margin: 4px 0;\n}\n#audit a,\n.proof a {\n  color: #554095;\n}\n#audit:target {\n  border-color: #8472bf;\n}\n@media (max-width: 600px) {\n  #audit {\n    padding: 16px;\n  }\n}\n\n#engineNotice {\n  margin: 0.5rem 0 0;\n  overflow-wrap: anywhere;\n  font-size: 0.9rem;\n}\n"
;
document.head.append(css)
;
document.body.innerHTML = "\n    <header>\n      <div class=\"wrap bar\">\n        <div class=\"brand\">\n          <svg width=\"42\" height=\"42\" viewBox=\"-22 -22 44 44\" id=\"lotus\"></svg>\n          Kālachakra\n        </div>\n        <nav>\n          <button id=\"homeBtn\" aria-pressed=\"true\">Personal</button>\n          <button id=\"labBtn\" aria-pressed=\"false\">Research</button>\n        </nav>\n        <button id=\"edit\">\n          <img src=\"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1wZW5jaWwiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Ik0yMS4xNzQgNi44MTJhMSAxIDAgMCAwLTMuOTg2LTMuOTg3TDMuODQyIDE2LjE3NGEyIDIgMCAwIDAtLjUuODNsLTEuMzIxIDQuMzUyYS41LjUgMCAwIDAgLjYyMy42MjJsNC4zNTMtMS4zMmEyIDIgMCAwIDAgLjgzLS40OTd6IiAvPgogIDxwYXRoIGQ9Im0xNSA1IDQgNCIgLz4KPC9zdmc+Cg==\" />\n          Birth details\n        </button>\n      </div>\n    </header>\n    <main class=\"wrap\">\n      <section id=\"engineChoice\" data-api=\"\" hidden>\n        <button type=\"button\" id=\"switchEngine\" aria-pressed=\"false\">Use Linux server</button>\n        <p id=\"engineNotice\" aria-live=\"polite\"></p>\n      </section>\n      <div id=\"personal\">\n        <div class=\"intro\">\n          <div>\n            <h1>Your life cycle</h1>\n            <div id=\"profile\"></div>\n          </div>\n          <div class=\"when\">\n            <button id=\"today\">Today</button>\n            <input type=\"date\" aria-label=\"View chart on date\" id=\"day\" />\n          </div>\n        </div>\n        <div id=\"message\" role=\"status\">Preparing the example chart on this device…</div>\n        <div id=\"results\" hidden>\n          <article>\n            <div class=\"story\">\n              <div class=\"eyebrow\" id=\"phase\"></div>\n              <h2 id=\"headline\"></h2>\n              <p id=\"reflection\"></p>\n              <div id=\"periods\"></div>\n            </div>\n            <svg id=\"dial\" viewBox=\"-175 -175 350 350\" role=\"img\" aria-label=\"Annual cycle\"></svg>\n          </article>\n          <h2>What the chart suggests</h2>\n          <p id=\"windowNote\"></p>\n          <div id=\"readingCards\"></div>\n          <div class=\"columns\">\n            <div>\n              <h2>Life areas</h2>\n              <p class=\"guide\">\n                Open a topic for its chart evidence, Sanskrit and next annual window. Dates mark\n                periods of emphasis, not event dates. Conflicting signs stay mixed.\n              </p>\n              <div class=\"panel\" id=\"areas\"></div>\n            </div>\n            <div>\n              <h2>Your timeline</h2>\n              <div class=\"panel\">\n                <div id=\"ranges\">\n                  <button>30 days</button>\n                  <button>1 year</button>\n                  <button>12 years</button>\n                  <button>Lifetime</button>\n                </div>\n                <div id=\"events\"></div>\n              </div>\n            </div>\n          </div>\n          <details class=\"panel fineBox\">\n            <summary>Finer periods · experimental</summary>\n            <p>\n              Calculated ranges only. The consulted texts do not establish event readings at these\n              three levels for this sign sequence.\n            </p>\n            <div id=\"finer\"></div>\n          </details>\n          <h2>Inside your birth chart</h2>\n          <div id=\"anchors\" class=\"panel\"></div>\n          <section id=\"audit\" aria-labelledby=\"auditHeading\">\n            <h2 id=\"auditHeading\">How the readings were checked</h2>\n            <p>\n              Verse numbers follow the Sanskrit Documents text of Bṛhat Parāśara Horā Śāstra (BPHS).\n              Each reading links to its Sanskrit basis. English summaries are interpretations. The\n              available evidence supports a comparison of editions, not a reconstruction of the\n              original manuscript.\n            </p>\n            <details>\n              <summary>Birth chart · what each rule can establish</summary>\n              <p>\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par1120.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  BPHS 11.2–13\n                </a>\n                assigns topics to houses. It does not give the date, likelihood or outcome of a\n                specific event. An unmatched condition leaves the outcome open.\n              </p>\n              <dl>\n                <dt>Resources and gains · 13.1–2, 22.2</dt>\n                <dd>\n                  The second ruler in the second, an angle or a trine favours resources. Houses 6, 8\n                  and 12 indicate pressure. The eleventh ruler in the eleventh, an angle or a trine\n                  favours gains. Neither rule specifies a salary, a source of income or payment\n                  instalments.\n                </dd>\n                <dt>Home and vehicles · 15.3</dt>\n                <dd>\n                  The Sanskrit reads the fourth ruler. Its own sign, own navāṃśa or exaltation\n                  supports domestic comfort. One English transcription says fifth. The Sanskrit\n                  wording and chapter context favour the fourth. No purchase date follows.\n                </dd>\n                <dt>Children and learning · 11.6, 16.1–2</dt>\n                <dd>\n                  Education and children share the fifth. The opening placement clause in chapter 16\n                  differs in the transcripts and Santhanam’s translation. The disputed clause is\n                  excluded from the decision. There is no inference about fertility, birth date or\n                  exam marks.\n                </dd>\n                <dt>Marriage · 18.1, 46.143–144</dt>\n                <dd>\n                  The seventh ruler in its own or exaltation sign supports marital happiness. A\n                  seventh-house period can highlight marriage. Neither result specifies a wedding\n                  date or a negotiating partner.\n                </dd>\n                <dt>Work · 21.2, 8, 14, 18</dt>\n                <dd>\n                  Own sign alone does not prove strength. Verse 8 requires an exalted tenth ruler\n                  with Jupiter and the ninth ruler in the tenth. Verse 14 concerns actions, so job\n                  security is left open. For verse 18, the tenth from the tenth is house 7. The\n                  debilitated career ruler and adverse occupants in both houses are required.\n                  Obstacles do not imply dismissal.\n                </dd>\n                <dt>Expenses and travel · 23.1–2, 11</dt>\n                <dd>\n                  Constructive spending differs from reduced spending. For 23.1–2 the app tests the\n                  narrower conjunction of conditions. For 23.11 it conservatively checks adverse\n                  company and aspect for both the twelfth and its ruler. This is a sufficient test\n                  used here. Movement between regions does not prove emigration.\n                </dd>\n              </dl>\n              <p>\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par2130.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Chapters 21–23 in Sanskrit ↗\n                </a>\n              </p>\n            </details>\n            <details>\n              <summary>Annual and long periods · how conflicting indications are handled</summary>\n              <p>\n                <b>Annual cycle.</b>\n                BPHS 74.8–14 distinguishes occupants, aspects and the ruler of an empty, unaspected\n                house. The app follows 74.19–22 for coincident anchors and annual progression.\n                Comparing a single active sign across the three circles is an implementation choice.\n                Santhanam’s worked examples and Mishra’s notes include other strength checks. The\n                counts shown here are preliminary under 74.15–17 and 27–28.\n              </p>\n              <p>\n                <b>Mahādaśā.</b>\n                BPHS 46.129–154 treats the twelve houses separately. Opposing sign and occupant\n                indications are mixed. The app estimates sign quality from its ruler. A favourable\n                sign in house 6 has a mixed reading. In houses 8 and 12 a warning is softened. An\n                adverse sign in houses 7, 9 and 11 reduces a benefit, while in house 10 the result\n                is mixed. Reduced benefit is not a reversal or a probability.\n              </p>\n              <p>\n                <b>Disagreements.</b>\n                House readings and annual counts are kept distinct. Opposed indications stay mixed.\n                Coincident dates show a shared sign only. There is no classical vote weighting in\n                the summary. For example, BPHS 49.7 and 65.2 disagree about Virgo in the Aries\n                division. Neither alternative is used as an event forecast. Research tables\n                reproduce competing motifs for comparison.\n              </p>\n              <p>\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par7180.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Chapter 74 ↗\n                </a>\n                ·\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par4650.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Chapters 46 and 49 ↗\n                </a>\n                ·\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par6170.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Chapter 65 ↗\n                </a>\n              </p>\n            </details>\n            <details>\n              <summary>How the periods are ordered and what the texts support</summary>\n              <p>\n                <b>Which order does this chart use?</b>\n                The default Mahādaśā continues within the same direction. After the fourth pāda it\n                switches to the other four-row pattern. BPHS 46.91–95 sets out the nine signs and\n                their starting point. The switch follows P. V. R. Narasimha Rao’s rule 4 and remains\n                an interpretive choice.\n              </p>\n              <p>\n                <b>Antardaśā stays in one row.</b>\n                Begin at the active sign’s position and wrap from position nine to one. BPHS 51.1–2\n                supports starting with the period ruler.\n                <a\n                  href=\"https://ignca.gov.in/Asi_data/6945.pdf#page=285\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Phaladīpikā 22.13–14 ↗\n                </a>\n                supports using the order and total of one formula. The Subodhinī edition shows the\n                wrap in both directions. In the forward 100-year row Sagittarius is followed by\n                Aries within its subperiods. In reverse, Aries is followed by Sagittarius. See\n                <a\n                  href=\"https://sa.wikisource.org/wiki/पृष्ठम्:श्रीमद्बृहत्पाराशरहोराशास्त्रम्_(सुबोधिनीटीकासहितम्).pdf/३८६\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  scan 386 ↗\n                </a>\n                and\n                <a\n                  href=\"https://sa.wikisource.org/wiki/पृष्ठम्:श्रीमद्बृहत्पाराशरहोराशास्त्रम्_(सुबोधिनीटीकासहितम्).pdf/४१६\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  scan 416 ↗\n                </a>\n                . Rao’s rule 5 instead crosses into the next row.\n              </p>\n              <p>\n                <a\n                  href=\"https://github.com/JayaKumarPommala/Astro-kalachakra/blob/main/docs/continuation.md\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Compare both orders and the Sanskrit evidence ↗\n                </a>\n              </p>\n              <p>\n                <b>Antardaśā.</b>\n                Santhanam’s chapter 51 notes, printed page 625, and Mishra’s Kālachakra example\n                divide a parent sign period by its row total after multiplying by the child sign\n                years. Aries in Aries is 7 × 7 ÷ 100 = 0.49 daśā years. This example establishes the\n                proportion. It does not prove every boundary transition.\n              </p>\n              <p>\n                BPHS 64.56–58 permits a friendship qualification. The app examines the short ruler’s\n                natural relationship toward the long ruler. The verse does not settle all ways of\n                measuring friendship. A neutral or identical ruler yields no directional verdict\n                under this rule. The reverse sequence has no automatic transfer of individual\n                forward examples.\n              </p>\n              <p>\n                <a\n                  href=\"https://astrofoxx.wordpress.com/wp-content/uploads/2018/11/jataka-parijata-vol-3.pdf#page=297\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Jātaka Pārijāta 17.107–111 ↗\n                </a>\n                gives additional evidence for the durations below. The order of the nine signs at\n                these depths remains a modeling choice.\n              </p>\n              <dl>\n                <dt>Pratyantardaśā · 17.109</dt>\n                <dd>\n                  Divide the subperiod proportionally using the years of the selected sign and the\n                  total for this pāda.\n                </dd>\n                <dt>Sūkṣma · 17.110</dt>\n                <dd>\n                  The printed translation explicitly includes Kālachakra. It uses the appropriate\n                  cycle total, which can differ from the 120-year planetary example in BPHS 62.1.\n                </dd>\n                <dt>Prāṇa · 17.111 and BPHS 63.1</dt>\n                <dd>\n                  The first gives a general proportion. The second describes a planetary period.\n                  Using the nine signs at this fifth level remains experimental.\n                </dd>\n              </dl>\n              <p>\n                These three intervals show timing only. The texts reviewed give no explicit\n                Kālachakra event table for these levels. The friendship rule stops at Antardaśā.\n              </p>\n              <p>\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par5160.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Chapter 51 ↗\n                </a>\n                ·\n                <a\n                  href=\"https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par6170.html\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Chapters 61–64 ↗\n                </a>\n              </p>\n            </details>\n            <details>\n              <summary>Manuscripts, editions and commentary consulted</summary>\n              <p>\n                <a\n                  href=\"https://samhitadev.iicdelhi.in/manuscripts/brhatparasarahorasastra-ms-coll-390item-1806\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  University of Pennsylvania, Ms. Coll. 390, item 1806 ↗\n                </a>\n                · SAMHiTA dates this copy to 1700–1850. Its record and preview were inspected. The\n                relevant folios could not be established. No reading is marked\n                manuscript-authenticated.\n              </p>\n              <p>\n                <a\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                  href=\"https://www.paruluniversity.ac.in/wp-content/uploads/2025/12/Parashara_Hora_Shastra.pdf\"\n                >\n                  Maharishi University Sanskrit edition ↗\n                </a>\n                · Comparison for selected house rules and chapter 46. OCR differences are not\n                evidence of a manuscript variant.\n              </p>\n              <p>\n                <a\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                  href=\"https://sourcelibrary.org/book/the-great-compendium-of-astrology-by-parashara-latter-ed\"\n                >\n                  Khemraj edition, 1926 ↗\n                </a>\n                · Contents checked for numbering only. Its first section lists Sudarshana as chapter\n                51. In the linked Sanskrit Documents text, it is chapter 74.\n              </p>\n              <p>\n                <a\n                  href=\"https://www.scribd.com/doc/133113539/BRIHAT-PARASHARA-HORA-SHASTRA-Vol-1-En-gI-isht-rans-I-a-tion-c-ommenlary-annotation-and-editing-by-R-SANTHANAM\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  R. Santhanam, volume I ↗\n                </a>\n                ·\n                <a\n                  href=\"https://www.scribd.com/document/623154606/Jyotish-BPHS-Santhanam-Vol-2\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Volume II ↗\n                </a>\n                ·\n                <a\n                  href=\"https://sanjayrath.com/wp-content/uploads/BPHS-BJC2.pdf#page=42\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Worked example ↗\n                </a>\n                ·\n                <a\n                  href=\"https://www.scribd.com/document/944175445/Brihat-Parashar-Hora-Shastra-Suresh-Chandra-Mishra-text\"\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                >\n                  Suresh Chandra Mishra, Hindi explanation ↗\n                </a>\n                . These are modern interpretive sources accessed through scans or OCR. No early\n                commentary was authenticated for all these passages.\n              </p>\n            </details>\n          </section>\n          <details class=\"notes\">\n            <summary>How to read this chart</summary>\n            <p>\n              The annual theme follows the highlighted house in the rising sign circle. The Moon and\n              Sun give two further perspectives in Research. The long and short periods follow a\n              separate Kālachakra clock. Dates use your birth time offset throughout. Each birthday\n              starts a new annual theme.\n            </p>\n            <p>\n              Life areas compare the birth chart with active annual and long periods. A period match\n              means its sign falls in the same house as the annual focus. This comparison is an app\n              convention. Subperiod friendship is shown as separate context. We leave opposing\n              indications mixed without inventing a strength ranking. The forecast cards show the\n              timing separately. BPHS refers to Bṛhat Parāśara Horā Śāstra. Sanskrit excerpts link\n              to the Sanskrit Documents transcription. The English forecasts are modern\n              applications, not literal translations. Planet counts are provisional. BPHS 74.15–17\n              and 27–28 also call for strength and Aṣṭakavarga comparisons, which are not resolved\n              in these summaries. A lifetime view covers the model’s 120 years and says nothing\n              about lifespan.\n            </p>\n            <p id=\"convention\"></p>\n          </details>\n        </div>\n      </div>\n      <div id=\"research\" hidden>\n        <h1>Sudarshana Chakra · SC-I01 Integrated</h1>\n        <p id=\"engineStatus\" role=\"status\">Loading the calculation engine…</p>\n        <p>\n          <span id=\"engineMode\">Khagola WebAssembly · on this device.</span>\n          Standard chart profile only. The optional BPHS pending modules are unavailable. No live\n          sky data. Lagna uses the injected reference offset. Five planetary corrections and\n          classical Lagna remain unvalidated.\n        </p>\n        <section>\n          <form id=\"f\">\n            <label>\n              Birth ISO date with offset\n              <input name=\"birth\" value=\"1996-07-14T08:15:00+05:30\" required />\n            </label>\n            <label>\n              Selected ISO date with offset\n              <input name=\"selected\" value=\"2026-12-08T12:00:00+05:30\" required />\n            </label>\n            <label>\n              Latitude\n              <input name=\"latitude\" type=\"number\" step=\"any\" value=\"20.296\" required />\n            </label>\n            <label>\n              Longitude\n              <input name=\"longitude\" type=\"number\" step=\"any\" value=\"85.824\" required />\n            </label>\n            <label>\n              Ayanāṃśa\n              <select id=\"frameChoice\">\n                <option value=\"lahiri\">Automatic · mean Lahiri</option>\n                <option value=\"manual\">Manual reference offset</option>\n              </select>\n            </label>\n            <label id=\"manualFrame\">\n              Reference frame offset (degrees)\n              <input name=\"offset\" type=\"number\" step=\"any\" value=\"24\" required />\n            </label>\n            <small id=\"frameValue\"></small>\n            <label>\n              Venus apogee profile\n              <select name=\"variant\">\n                <option>535</option>\n                <option>635</option>\n              </select>\n            </label>\n            <label>\n              Partner Moon longitude (optional)\n              <input name=\"partner_moon\" type=\"number\" min=\"0\" max=\"359.999999\" step=\"any\" />\n            </label>\n            <label>\n              Chart role for matching\n              <select name=\"matching_role\">\n                <option value=\"bride\">Bride</option>\n                <option value=\"groom\">Groom</option>\n              </select>\n            </label>\n            <label>\n              Supplied sunrise (optional)\n              <input name=\"sunrise\" type=\"time\" />\n            </label>\n            <label>\n              Supplied sunset (optional)\n              <input name=\"sunset\" type=\"time\" />\n            </label>\n            <button>Calculate</button>\n          </form>\n          <p id=\"err\" role=\"alert\"></p>\n        </section>\n        <section>\n          <label>\n            Life year\n            <span id=\"yr\"></span>\n            <input id=\"slider\" type=\"range\" min=\"1\" max=\"120\" value=\"1\" />\n          </label>\n          <p id=\"preview_status\"></p>\n          <button id=\"sync\" type=\"button\">Recalculate selected date at preview year</button>\n          <label>\n            Mode\n            <select id=\"mode\">\n              <option value=\"sign\">Common sign</option>\n              <option value=\"house\">Same house</option>\n            </select>\n          </label>\n          <label>\n            Grahas\n            <select id=\"display\">\n              <option value=\"natal\">Natal</option>\n              <option value=\"transit\">Transit</option>\n              <option value=\"both\">Both</option>\n            </select>\n          </label>\n          <svg id=\"wheel\" viewBox=\"0 0 600 600\"></svg>\n          <p>Inner: Lagna · Middle: Chandra · Outer: Surya · Gold: active sector</p>\n          <pre id=\"reading\"></pre>\n        </section>\n        <section>\n          <h2>Selected life-area evidence</h2>\n          <div id=\"themes\"></div>\n        </section>\n        <section id=\"kc\">\n          <h2>Kālachakra Daśā</h2>\n          <small id=\"kcdate\"></small>\n          <label>\n            Calculation method\n            <select name=\"kala_policy\" form=\"f\" id=\"kcp\">\n              <option value=\"zodiac\">Next zodiac pāda</option>\n              <option value=\"tutorial\">Tutorial · Family, 360 days, natal anchors</option>\n              <option value=\"triad\">Stay in the triad</option>\n              <option value=\"family\" selected>Alternate families</option>\n              <option value=\"star\">Stay in the birth star</option>\n              <option value=\"repeat\">Repeat the row</option>\n            </select>\n          </label>\n          <label>\n            Birth balance\n            <select id=\"kcb\">\n              <option value=\"angular\">Moon longitude · 200 arcminutes</option>\n              <option value=\"mean15\">Time · mean 15 ghaṭikās</option>\n              <option value=\"actual\">Time · actual quarter</option>\n            </select>\n          </label>\n          <div id=\"kctime\" hidden>\n            <small>\n              Enter elapsed and total time for the entire birth star in ghaṭikās. Use decimals or\n              fractions. The quarter must match the Moon.\n            </small>\n            <label>\n              Elapsed\n              <input id=\"kcel\" placeholder=\"58.25\" />\n            </label>\n            <label>\n              Total\n              <input id=\"kctotal\" placeholder=\"3571/60\" />\n            </label>\n            <button id=\"kcapply\" type=\"button\">Apply times</button>\n          </div>\n          <div id=\"kcgrid\"></div>\n          <div id=\"kcread\" aria-live=\"polite\"></div>\n          <section id=\"kccompare\">\n            <details open>\n              <summary>After the ninth sign</summary>\n              <div id=\"kcnxt\"></div>\n              <p>\n                Family continuation follows Rao’s rule 4. BPHS 46.91–95 does not specify a unique\n                wrap.\n              </p>\n            </details>\n            <details>\n              <summary>Nine Antardaśās in this Mahādaśā</summary>\n              <p id=\"kcorder\"></p>\n              <p>\n                Start at the active major position and wrap within the same row. Each duration\n                equals the major period multiplied by the sign’s years and divided by the row total.\n                <a\n                  target=\"_blank\"\n                  rel=\"noopener\"\n                  href=\"https://github.com/JayaKumarPommala/Astro-kalachakra/blob/main/docs/continuation.md\"\n                >\n                  Why this order? ↗\n                </a>\n              </p>\n            </details>\n            <details>\n              <summary>Three finer periods · timing only</summary>\n              <div id=\"kcfine\"></div>\n            </details>\n            <details>\n              <summary>Source comparisons and uncertainties</summary>\n              <div id=\"kctable\"></div>\n            </details>\n            <details>\n              <summary>Directions, anchors and natal yogas</summary>\n              <div id=\"kcctx\"></div>\n            </details>\n          </section>\n          <small>\n            Traditional interpretations. Dates use the birth clock and fixed offset. Tutorial counts\n            days from midnight. Exact boundaries determine the selected period. The annual preview\n            does not move these periods. Recalculate to change the date.\n          </small>\n        </section>\n        <section>\n          <h2>Module results</h2>\n          <p>Expand each result for full evidence and source profiles.</p>\n          <div id=\"details\"></div>\n          <button id=\"export\" type=\"button\">Export calculation JSON</button>\n        </section>\n      </div>\n      <footer>\n        Traditional astrology. Outcomes are uncertain. The rising sign and five planetary\n        corrections are experimental.\n        <a href=\"credits.txt\" target=\"_blank\">Data & credits</a>\n        · 0.53\n      </footer>\n    </main>\n    <dialog id=\"modal\">\n      <form id=\"entry\">\n        <div class=\"bar\">\n          <h2>Birth details</h2>\n          <button type=\"button\" id=\"closeBtn\" aria-label=\"Close\"><img src=\"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS14IgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMTggNiA2IDE4IiAvPgogIDxwYXRoIGQ9Im02IDYgMTIgMTIiIC8+Cjwvc3ZnPgo=\" /></button>\n        </div>\n        <label>\n          Birth date\n          <input required type=\"date\" id=\"dob\" />\n        </label>\n        <label>\n          Local birth time\n          <input required type=\"time\" id=\"tob\" step=\"1\" />\n        </label>\n        <label>\n          Birthplace\n          <input required id=\"city\" placeholder=\"Search for a city\" autocomplete=\"off\" />\n        </label>\n        <div id=\"matches\"></div>\n        <div id=\"zone\"></div>\n        <details id=\"custom\">\n          <summary>City missing or time different?</summary>\n          <label>\n            Latitude\n            <input type=\"number\" step=\"any\" min=\"-90\" max=\"90\" id=\"lat\" />\n          </label>\n          <label>\n            Longitude\n            <input type=\"number\" step=\"any\" min=\"-180\" max=\"180\" id=\"lon\" />\n          </label>\n          <label>\n            UTC offset at birth\n            <input placeholder=\"+05:30\" id=\"utc\" />\n          </label>\n        </details>\n        <p id=\"warning\" role=\"alert\"></p>\n        <button id=\"save\">Show my chart</button>\n        <small id=\"birthPrivacy\">\n          Birth details are processed within this browser by Khagola WebAssembly. Refreshing\n          restores the sample.\n        </small>\n      </form>\n    </dialog>\n    <footer class=\"wrap\" style=\"padding: 1rem 0 2rem\">\n      <a href=\"https://github.com/JayaKumarPommala/Astro-kalachakra\">Original project</a>\n      ·\n      <a href=\"credits.txt\">Credits</a>\n    </footer>\n    \n    \n    \n    \n    \n    \n  "
;
const iconURLs = {"arrow-right":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1hcnJvdy1yaWdodCIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0iTTUgMTJoMTQiIC8+CiAgPHBhdGggZD0ibTEyIDUgNyA3LTcgNyIgLz4KPC9zdmc+Cg==","briefcase-business":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1icmllZmNhc2UtYnVzaW5lc3MiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Ik0xMiAxMmguMDEiIC8+CiAgPHBhdGggZD0iTTE2IDZWNGEyIDIgMCAwIDAtMi0yaC00YTIgMiAwIDAgMC0yIDJ2MiIgLz4KICA8cGF0aCBkPSJNMjIgMTNhMTguMTUgMTguMTUgMCAwIDEtMjAgMCIgLz4KICA8cmVjdCB3aWR0aD0iMjAiIGhlaWdodD0iMTQiIHg9IjIiIHk9IjYiIHJ4PSIyIiAvPgo8L3N2Zz4K","calendar-days":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1jYWxlbmRhci1kYXlzIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNOCAydjMiIC8+CiAgPHBhdGggZD0iTTE2IDJ2MyIgLz4KICA8cmVjdCB4PSIzIiB5PSIzIiB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHJ4PSIyIiAvPgogIDxwYXRoIGQ9Ik0zIDloMTgiIC8+CiAgPHBhdGggZD0iTTggMTNoLjAxIiAvPgogIDxwYXRoIGQ9Ik0xMiAxM2guMDEiIC8+CiAgPHBhdGggZD0iTTE2IDEzaC4wMSIgLz4KICA8cGF0aCBkPSJNOCAxN2guMDEiIC8+CiAgPHBhdGggZD0iTTEyIDE3aC4wMSIgLz4KICA8cGF0aCBkPSJNMTYgMTdoLjAxIiAvPgo8L3N2Zz4K","chevron-down":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1jaGV2cm9uLWRvd24iCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Im02IDkgNiA2IDYtNiIgLz4KPC9zdmc+Cg==","heart":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1oZWFydCIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0iTTIgOS41YTUuNSA1LjUgMCAwIDEgOS41OTEtMy42NzYuNTYuNTYgMCAwIDAgLjgxOCAwQTUuNDkgNS40OSAwIDAgMSAyMiA5LjVjMCAyLjI5LTEuNSA0LTMgNS41bC01LjQ5MiA1LjMxM2EyIDIgMCAwIDEtMyAuMDE5TDUgMTVjLTEuNS0xLjUtMy0zLjItMy01LjUiIC8+Cjwvc3ZnPgo=","house":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1ob3VzZSIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0iTTE1IDIxdi04YTEgMSAwIDAgMC0xLTFoLTRhMSAxIDAgMCAwLTEgMXY4IiAvPgogIDxwYXRoIGQ9Ik0zIDEwYTIgMiAwIDAgMSAuNzA5LTEuNTI4bDctNmEyIDIgMCAwIDEgMi41ODIgMGw3IDZBMiAyIDAgMCAxIDIxIDEwdjlhMiAyIDAgMCAxLTIgMkg1YTIgMiAwIDAgMS0yLTJ6IiAvPgo8L3N2Zz4K","lock-keyhole":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1sb2NrLWtleWhvbGUiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTYiIHI9IjEiIC8+CiAgPHJlY3QgeD0iMyIgeT0iMTAiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxMiIgcng9IjIiIC8+CiAgPHBhdGggZD0iTTcgMTBWN2E1IDUgMCAwIDEgMTAgMHYzIiAvPgo8L3N2Zz4K","moon":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1tb29uIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMjAuOTg1IDEyLjQ4NmE5IDkgMCAxIDEtOS40NzMtOS40NzJjLjQwNS0uMDIyLjYxNy40Ni40MDIuODAzYTYgNiAwIDAgMCA4LjI2OCA4LjI2OGMuMzQ0LS4yMTUuODI1LS4wMDQuODAzLjQwMSIgLz4KPC9zdmc+Cg==","orbit":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1vcmJpdCIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0iTTIwLjM0MSA2LjQ4NEExMCAxMCAwIDAgMSAxMC4yNjYgMjEuODUiIC8+CiAgPHBhdGggZD0iTTMuNjU5IDE3LjUxNkExMCAxMCAwIDAgMSAxMy43NCAyLjE1MiIgLz4KICA8Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIzIiAvPgogIDxjaXJjbGUgY3g9IjE5IiBjeT0iNSIgcj0iMiIgLz4KICA8Y2lyY2xlIGN4PSI1IiBjeT0iMTkiIHI9IjIiIC8+Cjwvc3ZnPgo=","pencil":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1wZW5jaWwiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Ik0yMS4xNzQgNi44MTJhMSAxIDAgMCAwLTMuOTg2LTMuOTg3TDMuODQyIDE2LjE3NGEyIDIgMCAwIDAtLjUuODNsLTEuMzIxIDQuMzUyYS41LjUgMCAwIDAgLjYyMy42MjJsNC4zNTMtMS4zMmEyIDIgMCAwIDAgLjgzLS40OTd6IiAvPgogIDxwYXRoIGQ9Im0xNSA1IDQgNCIgLz4KPC9zdmc+Cg==","sprout":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1zcHJvdXQiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Ik0xNCA5LjUzNlY3YTQgNCAwIDAgMSA0LTRoMS41YS41LjUgMCAwIDEgLjUuNVY1YTQgNCAwIDAgMS00IDQgNCA0IDAgMCAwLTQgNGMwIDIgMSAzIDEgNWE1IDUgMCAwIDEtMSAzIiAvPgogIDxwYXRoIGQ9Ik00IDlhNSA1IDAgMCAxIDggNCA1IDUgMCAwIDEtOC00IiAvPgogIDxwYXRoIGQ9Ik01IDIxaDE0IiAvPgo8L3N2Zz4K","sun":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1zdW4iCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiIC8+CiAgPHBhdGggZD0iTTEyIDJ2MiIgLz4KICA8cGF0aCBkPSJNMTIgMjB2MiIgLz4KICA8cGF0aCBkPSJtNC45MyA0LjkzIDEuNDEgMS40MSIgLz4KICA8cGF0aCBkPSJtMTcuNjYgMTcuNjYgMS40MSAxLjQxIiAvPgogIDxwYXRoIGQ9Ik0yIDEyaDIiIC8+CiAgPHBhdGggZD0iTTIwIDEyaDIiIC8+CiAgPHBhdGggZD0ibTYuMzQgMTcuNjYtMS40MSAxLjQxIiAvPgogIDxwYXRoIGQ9Im0xOS4wNyA0LjkzLTEuNDEgMS40MSIgLz4KPC9zdmc+Cg==","sunrise":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS1zdW5yaXNlIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMTIgM3Y2IiAvPgogIDxwYXRoIGQ9Ik0xNiAxN2E0IDQgMCAwIDAtOCAwIiAvPgogIDxwYXRoIGQ9Im0xOS4wNyA5LjkzLTEuNDEgMS40MSIgLz4KICA8cGF0aCBkPSJNMiAxN2gyIiAvPgogIDxwYXRoIGQ9Ik0yMCAxN2gyIiAvPgogIDxwYXRoIGQ9Ik0yMiAyMUgyIiAvPgogIDxwYXRoIGQ9Im00LjkzIDkuOTMgMS40MSAxLjQxIiAvPgogIDxwYXRoIGQ9Im05IDYgMy0zIDMgMyIgLz4KPC9zdmc+Cg==","wallet":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS13YWxsZXQiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Ik0xOSA3VjRhMSAxIDAgMCAwLTEtMUg1YTIgMiAwIDAgMCAwIDRoMTVhMSAxIDAgMCAxIDEgMXY0aC0zYTIgMiAwIDAgMCAwIDRoM2ExIDEgMCAwIDAgMS0xdi0yYTEgMSAwIDAgMC0xLTEiIC8+CiAgPHBhdGggZD0iTTMgNXYxNGEyIDIgMCAwIDAgMiAyaDE1YTEgMSAwIDAgMCAxLTF2LTQiIC8+Cjwvc3ZnPgo=","x":"data:image/svg+xml;base64,PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYxLjk0LjAgLSBJU0MgLS0+CjxzdmcKICBjbGFzcz0ibHVjaWRlIGx1Y2lkZS14IgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMTggNiA2IDE4IiAvPgogIDxwYXRoIGQ9Im02IDYgMTIgMTIiIC8+Cjwvc3ZnPgo="}
;
// The Linux build embeds this transport and omits the browser engine.
async function remoteChart(origin, payload) {
  let response
  try {
    response = await fetch(origin + '/v1/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'origin',
      signal: AbortSignal.timeout(90000),
    })
  } catch {
    throw Error('Linux server unavailable. Please try again.')
  }
  if (response.status === 422) throw Error('The engine could not process these inputs.')
  if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/json')
    throw Error('Linux server unavailable. Please try again.')
  return response.json()
}

const iconPath = (name) => iconURLs[name]
async function loadCities() {
  return (await fetch(new URL('./cities.json', import.meta.url)).catch(() => fetch('./cities.json'))).json()
}

// Browser engine begins here.
const localEngine = createKhagola(Uint8Array.from(atob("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IAEgAhALIQFCASECIAEgAoMhAUIDIQIgASACEAohASAAIAGFIQBC4IKUAacgADcAAEIAIQBC6IKUAacgADcAAELggpQBpykAACEAQgAhASAAIAFRrSEAIABQRQRAQuQAIQBC6IKUAacgADcAAAtC4IKUAacpAAAhAEIBIQEgACABUa0hACAAUEUEQELVACEAQuiClAGnIAA3AAALQuCClAGnKQAAIQBCAiEBIAAgAVGtIQAgAFBFBEBC0wAhAELogpQBpyAANwAAC0LggpQBpykAACEAQgMhASAAIAFRrSEAIABQRQRAQtYAIQBC6IKUAacgADcAAAtC6IKUAacpAAAhACAACzsBA35C+IGUAacpAAAhAEKAgpQBpykAACEBQgQhAiABIAIQCiEBIAAgARAOIQBCDyEBIAAgAYMhACAACzUBA35Ch8zqksHHoogFIQAQJCEBQgUhAiABIAIQCiEBIAAgARAOIQBCHyEBIAAgAYMhACAAC34BAn5C8IGUAacpAAAhAELwgpQBpyAANwAAQvCBlAGnKQAAIQBCDCEBIAAgARALIQBCASEBIAAgAYMhACAAUEUEQEIHIQBC8IGUAacpAAAhASAAIAEQCCEAQvCClAGnIAA3AAALQvCClAGnKQAAIQBCDCEBIAAgARAMIQAgAAuyBAEDfkKIgpQBpykAACEAQhAhASAAIAEQByEAIAAQHiEAQviClAGnIAA3AABC8IGUAacpAAAhAEL4gpQBpykAACEBIAAgARAMIQBCgIOUAacgADcAAELwgZQBpykAACEAQoCDlAGnKQAAIQEgACABEAghAEKIg5QBpyAANwAAQoiClAGnKQAAIQBCACEBIAAgAVGtIQAgAFBFBEBC8IGUAacpAAAhAEIMIQEgACABEAwhAEKAg5QBpyAANwAAQvCBlAGnKQAAIQBCgIOUAacpAAAhASAAIAEQCCEAQoiDlAGnIAA3AABCgIOUAacpAAAhAEIIIQEgACABWa0hACAAUEUEQEKAg5QBpykAACEAQpCClAGnKQAAIQEgACABEAchAEKQg5QBpyAANwAAQpCDlAGnKQAAIQBCCCEBIAAgAVmtIQBCkIOUAacpAAAhAUIMIQIgASACU60hASAAIAGDIQAgAFBFBEBCDCEAQviClAGnIAA3AAAFQoiDlAGnKQAAIQBCGCEBIAAgARAMIQBCACEBIAAgAVGtIQAgAFBFBEBCCCEAQpiDlAGnIAA3AAAFQgQhAEKYg5QBpyAANwAAC0KAg5QBpykAACEAQpiDlAGnKQAAIQEgACABEAghAEKAg5QBpyAANwAACwsLQoiDlAGnKQAAIQBCgIOUAacpAAAhAUKQgpQBpykAACECIAEgAhAHIQFC+IKUAacpAAAhAiABIAIQDCEBIAAgARAHIQAgAAtWAQJ+QtiBlAGnKQAAIQBC0IGUAacpAAAhASAAIAEQDCEAQqCDlAGnIAA3AABC4IGUAacpAAAhAELogZQBpykAACEBIAAgARAMIQBCqIOUAacgADcAAAv9AQEHfkKgg5QBpykAACEAQsCClAGnKQAAIQFC0IGUAacpAAAhAiAAIAEgAhATIQBCqIOUAacpAAAhAULAgpQBpykAACECQuiBlAGnKQAAIQMgASACIAMQEyEBIAAgARAHIQBCoIOUAacpAAAhAULAgpQBpykAACECQtCBlAGnKQAAIQMgASACIAMQFCEBQtCBlAGnKQAAIQJC6IGUAacpAAAhA0Kog5QBpykAACEEQsCClAGnKQAAIQVC6IGUAacpAAAhBiAEIAUgBhAUIQQgAyAEEAghA0LogZQBpykAACEEIAEgAiADIAQQESEBIAFQrSEBIAAgARAHIQAgAAuGAQEDfhAoQgEhAELAgpQBpyAANwAAECkhAEKwg5QBpyAANwAAQtiBlAGnKQAAIQBC0IGUAacpAAAhASAAIAEQCyEAQuCBlAGnKQAAIQFC6IGUAacpAAAhAiABIAIQCyEBIAAgARAHIQBCsIOUAacpAAAhASAAIAEQByEAQriDlAGnIAA3AAALzQwBA35CACEAIAAQFSEAQsCDlAGnIAA3AABCASEAIAAQFSEAQsiDlAGnIAA3AABCAiEAIAAQFSEAQtiBlAGnIAA3AABCAyEAIAAQFSEAQtCBlAGnIAA3AABCBCEAIAAQFSEAQtCDlAGnIAA3AABCBSEAIAAQFSEAQtiDlAGnIAA3AABCwIOUAacpAAAhAEIAIQEgACABWa0hAELIg5QBpykAACEBQgAhAiABIAJVrSEBIAAgAYMhAELYgZQBpykAACEBQgAhAiABIAJZrSEBIAAgAYMhAELQgZQBpykAACEBQgAhAiABIAJVrSEBIAAgAYMhACAAEBdC0IOUAacpAAAhAEIAIQEgACABWa0hAELQg5QBpykAACEBQgUhAiABIAJXrSEBIAAgAYMhACAAEBdC2IOUAacpAAAhAEIAIQEgACABWa0hAELYg5QBpykAACEBQgIhAiABIAJXrSEBIAAgAYMhACAAEBdC0IOUAacpAAAhAEKIgpQBpyAANwAAQtCDlAGnKQAAIQBCBSEBIAAgAVGtIQAgAFBFBEBCACEAQoiClAGnIAA3AAALQsCDlAGnKQAAIQBC6AIhAULIg5QBpykAACECIAEgAhAKIQEgACABEAwhAEIDIQEgACABEAohAELgg5QBpyAANwAAQsiDlAGnKQAAIQBCCiEBIAAgARAKIQBC6IOUAacgADcAAELgg5QBpykAACEAQuiDlAGnKQAAIQEgACABEAshAELwgZQBpyAANwAAQvCBlAGnKQAAIQBC8IOUAacgADcAABAiIQBC+IGUAacgADcAABAjIQBC+IOUAacgADcAAELgg5QBpykAACEAQuiDlAGnKQAAIQEgACABEAwhAEKAhJQBpyAANwAAQuiDlAGnKQAAIQBCiISUAacgADcAAELYg5QBpykAACEAIABQRQRAQgYhACAAEBUhAEKQhJQBpyAANwAAQgchACAAEBUhAEKYhJQBpyAANwAAQgghACAAEBUhAEKghJQBpyAANwAAQqCElAGnKQAAIQBCACEBIAAgAVWtIQBCmISUAacpAAAhAUIAIQIgASACVa0hASAAIAGDIQBCkISUAacpAAAhAUIAIQIgASACWa0hASAAIAGDIQBCkISUAacpAAAhAUKYhJQBpykAACECIAEgAlOtIQEgACABgyEAIAAQF0KQhJQBpykAACEAQgQhASAAIAEQCiEAQpiElAGnKQAAIQEgACABEAshAELwgZQBpykAACEBQgMhAiABIAKDIQEgACABUa0hACAAEBdCkISUAacpAAAhAEIEIQEgACABEAohAEKYhJQBpykAACEBIAAgARAMIQBCgISUAacgADcAAEKYhJQBpykAACEAQoiElAGnIAA3AABC2IOUAacpAAAhAEIBIQEgACABUa0hACAAUEUEQEKghJQBpykAACEAQjwhASAAIAEQCiEAQoiElAGnIAA3AAALQoCElAGnKQAAIQBCiISUAacpAAAhASAAIAFTrSEAIAAQFwtCgISUAacpAAAhAEKIhJQBpykAACEBIAAgARAPIQBCqISUAacgADcAAEKAhJQBpykAACEAQqiElAGnKQAAIQEgACABEAshAEKAhJQBpyAANwAAQoiElAGnKQAAIQBCqISUAacpAAAhASAAIAEQCyEAQoiElAGnIAA3AABC+IOUAacpAAAhAEKIhJQBpykAACEBIAAgARAPIQBCqISUAacgADcAAEKAhJQBpykAACEAQviDlAGnKQAAIQFCqISUAacpAAAhAiABIAIQCyEBIAAgARAKIQBC4IGUAacgADcAAEKIhJQBpykAACEAQqiElAGnKQAAIQEgACABEAshAELogZQBpyAANwAAECpC8IGUAacpAAAhAEIMIQEgACABEAshAEIBIQEgACABgyEAQgghASAAIAEQCiEAQoCClAGnIAA3AAAQJCEAQgUhASAAIAEQFkIIIQBCgIKUAacpAAAhASAAIAEQCCEAQoCClAGnIAA3AAAQJCEAQgYhASAAIAEQFkLwg5QBpykAACEAQgEhASAAIAEQByEAQgAhASAAIAEQFhAmIQBCByEBIAAgARAWQuCBlAGnKQAAIQBCAyEBIAAgARAWQuiBlAGnKQAAIQBCBCEBIAAgARAWC/IHAQN+QoiClAGnKQAAIQBCECEBIAAgARAHIQAgABAeIQBCBCEBIAAgARALIQBC4gIhASAAIAEQCiEAQrCElAGnIAA3AABCiIKUAacpAAAhAEIEIQEgACABUa0hACAAUEUEQEL4g5QBpykAACEAQrCElAGnIAA3AAALQriDlAGnKQAAIQBCsISUAacpAAAhASAAIAEQCyEAQrCElAGnKQAAIQEgACABEAohAEK4hJQBpyAANwAAQgwhAELAhJQBpyAANwAAQriElAGnKQAAIQAgAFBFBEBCiIKUAacpAAAhAEIAIQEgACABUa0hAELwgZQBpykAACEBQgwhAiABIAIQDCEBQgghAiABIAJZrSEBIAAgAYMhACAAUEUEQELwgZQBpykAACEAQhghASAAIAEQDCEAQgwhASAAIAFTrSEAIABQRQRAQvCBlAGnKQAAIQBCCCEBIAAgARAIIQBC8IGUAacgADcAAAVC8IGUAacpAAAhAEIEIQEgACABEAghAELwgZQBpyAANwAACwtC8IGUAacpAAAhAELIhJQBpyAANwAAQgAhAEIBIQEgACABEAghAEKQgpQBpyAANwAAECchAELwgZQBpyAANwAAECIhAEIgIQEgACABEA4hAELAhJQBpyAANwAAQsiElAGnKQAAIQBC8IGUAacgADcAAAtCASEAQpCClAGnIAA3AAACQANAECBCuIOUAacpAAAhAEK4hJQBpykAACEBIAAgARAIIQBC+IOUAacpAAAhASAAIAFZrSEAIABQDQFC+IGUAacpAAAhAEIgIQEgACABEA4hAELAhJQBpyAANwAAQriElAGnKQAAIQBC+IOUAacpAAAhASAAIAEQByEAQriElAGnIAA3AAAQJyEAQvCBlAGnIAA3AAAQIiEAQviBlAGnIAA3AAAQIyEAQviDlAGnIAA3AAAMAAsLQvCBlAGnKQAAIQBCASEBIAAgARAHIQBCASEBIAAgARAWQvCBlAGnKQAAIQBCDCEBIAAgARALIQBCASEBIAAgAYMhAELQhJQBpyAANwAAQtCElAGnKQAAIQAgAFCtIQBCAiEBIAAgARAWQtCElAGnKQAAIQBCCCEBIAAgARAKIQBCgIKUAacgADcAABAkIQBC2ISUAacgADcAAEIIIQBCgIKUAacpAAAhASAAIAEQCCEAQoCClAGnIAA3AAAQJCEAQuCElAGnIAA3AABC2ISUAacpAAAhAEIIIQEgACABEBZC4ISUAacpAAAhAEIJIQEgACABEBYQJiEAQgohASAAIAEQFkL4gZQBpykAACEAQgshASAAIAEQFkL4g5QBpykAACEAQgwhASAAIAEQFgv5AQEEfkKYgpQBpykAACEAQgUhASAAIAFRrSEAQqCClAGnKQAAIQFCAyECIAEgAlGtIQEgACABgyEAQpiClAGnKQAAIQFCBCECIAEgAlGtIQFCoIKUAacpAAAhAkICIQMgAiADUa0hAiABIAKDIQEgACABhCEAQpiClAGnKQAAIQFCAiECIAEgAlGtIQFCoIKUAacpAAAhAkIEIQMgAiADUa0hAiABIAKDIQEgACABhCEAQpiClAGnKQAAIQFCAyECIAEgAlGtIQFCoIKUAacpAAAhAkIFIQMgAiADUa0hAiABIAKDIQEgACABhCEAIABCAVYEQBAECyAAC/kBAQR+QpiClAGnKQAAIQBCCyEBIAAgAVGtIQBCoIKUAacpAAAhAUIHIQIgASACUa0hASAAIAGDIQBCmIKUAacpAAAhAUIHIQIgASACUa0hAUKggpQBpykAACECQgshAyACIANRrSECIAEgAoMhASAAIAGEIQBCmIKUAacpAAAhAUIIIQIgASACUa0hAUKggpQBpykAACECQgAhAyACIANRrSECIAEgAoMhASAAIAGEIQBCmIKUAacpAAAhAUIAIQIgASACUa0hAUKggpQBpykAACECQgghAyACIANRrSECIAEgAoMhASAAIAGEIQAgAEIBVgRAEAQLIAAL+QEBBH5CqIKUAacpAAAhAEIFIQEgACABUa0hAEKYgpQBpykAACEBQgMhAiABIAJRrSEBIAAgAYMhAEKggpQBpykAACEBQgQhAiABIAJRrSEBIAAgAYMhAEKwgpQBpykAACEBQgIhAiABIAJRrSEBIAAgAYMhAEKogpQBpykAACEBQgIhAiABIAJRrSEBQpiClAGnKQAAIQJCBCEDIAIgA1GtIQIgASACgyEBQqCClAGnKQAAIQJCAyEDIAIgA1GtIQIgASACgyEBQrCClAGnKQAAIQJCBSEDIAIgA1GtIQIgASACgyEBIAAgAYQhACAAQgFWBEAQBAsgAAvjAgEEfkKYgpQBpykAACEAQgMhASAAIAFRrSEAQqCClAGnKQAAIQFCBCECIAEgAlGtIQEgACABgyEAQpiClAGnKQAAIQFCBCECIAEgAlGtIQFCoIKUAacpAAAhAkIDIQMgAiADUa0hAiABIAKDIQEgACABhCEAQqiClAGnKQAAIQFCmIKUAacpAAAhAiABIAIQCCEBQuiElAGnIAE3AABCsIKUAacpAAAhAUKggpQBpykAACECIAEgAhAIIQFC8ISUAacgATcAAELohJQBpykAACEBQgIhAiABIAJRrSEBQuiElAGnKQAAIQJCAiEDIAIgAxAHIQJCACEDIAIgA1GtIQIgASAChCEBQvCElAGnKQAAIQJCAiEDIAIgA1GtIQIgASAChCEBQvCElAGnKQAAIQJCAiEDIAIgAxAHIQJCACEDIAIgA1GtIQIgASAChCEBIAAgAYMhACAAQgFWBEAQBAsgAAu1AgEDfkIFIQBC+ISUAacgADcAAEKYgpQBpykAACEAQqCClAGnKQAAIQEgACABEAghAEIMIQEgACABEAwhAEKAhZQBpyAANwAAQoCFlAGnKQAAIQBCASEBIAAgAVGtIQBCgIWUAacpAAAhAUILIQIgASACUa0hASAAIAGEIQAgAFBFBEBCASEAQviElAGnIAA3AAALEDAhACAAUEUEQEIFIQBC+ISUAacgADcAAAsQLyEAIABQRQRAQgMhAEL4hJQBpyAANwAACxAuIQAgAFBFBEBCBCEAQviElAGnIAA3AAALEC0hACAAUEUEQEICIQBC+ISUAacgADcAAAtCmIKUAacpAAAhAEIMIQEgACABUa0hACAAUEUEQEIAIQBC+ISUAacgADcAAAtC+ISUAacpAAAhACAAC9wHAQJ+QgAhAEKAgpQBpyAANwAAAkADQBAgQriDlAGnKQAAIQBCuISUAacpAAAhASAAIAEQCCEAECUhASAAIAFZrSEAIABQDQEQJCEAQsCElAGnIAA3AABCuISUAacpAAAhABAlIQEgACABEAchAEK4hJQBpyAANwAAQoCClAGnKQAAIQBCASEBIAAgARAHIQBCgIKUAacgADcAAAwACwtCgIKUAacpAAAhAEKIhZQBpyAANwAAECQhAEKQhZQBpyAANwAAECUhAEKYhZQBpyAANwAAQriElAGnKQAAIQBCmIWUAacpAAAhASAAIAEQByEAQqCFlAGnIAA3AABCgIKUAacpAAAhAEINIQEgACABEBZCkIWUAacpAAAhAEIOIQEgACABEBZCuISUAacpAAAhAEIPIQEgACABEBZCoIWUAacpAAAhAEIQIQEgACABEBZCwISUAacpAAAhAEIRIQEgACABEBZCwISUAacpAAAhAEKYgpQBpyAANwAAQpCFlAGnKQAAIQBCoIKUAacgADcAAELwgZQBpykAACEAQsiElAGnIAA3AABC+IGUAacpAAAhAEKohZQBpyAANwAAQoCClAGnKQAAIQBCAiEBIAAgAVOtIQAgAFBFBEBCACEAQgEhASAAIAEQCCEAQpCClAGnIAA3AAAQJyEAQvCBlAGnIAA3AAAQIiEAQviBlAGnIAA3AABCgIKUAacpAAAhAEIHIQEgACABEAchAEKAgpQBpyAANwAABUKAgpQBpykAACEAQgIhASAAIAEQCCEAQoCClAGnIAA3AAALECQhAEKogpQBpyAANwAAQsiElAGnKQAAIQBC8IGUAacgADcAAEKohZQBpykAACEAQviBlAGnIAA3AABCiIWUAacpAAAhAEIIIQEgACABUa0hACAAUEUEQEIBIQBCkIKUAacgADcAABAnIQBC8IGUAacgADcAABAiIQBC+IGUAacgADcAAEIAIQBCgIKUAacgADcAAAVCiIWUAacpAAAhAEIBIQEgACABEAchAEKAgpQBpyAANwAACxAkIQBCsIKUAacgADcAAELIhJQBpykAACEAQvCBlAGnIAA3AABCqIWUAacpAAAhAEL4gZQBpyAANwAAEDEhAEISIQEgACABEBZC0ISUAacpAAAhACAAUEUEQEIJIQBCiIWUAacpAAAhASAAIAEQCCEAQrCFlAGnIAA3AAAFQoiFlAGnKQAAIQBCASEBIAAgARAHIQBCsIWUAacgADcAAAtCsIWUAacpAAAhAEITIQEgACABEBZCiIWUAacpAAAhAEKAgpQBpyAANwAAC1YBAn5CuIOUAacpAAAhAEK4hJQBpykAACEBIAAgARAIIQBCsIOUAacpAAAhASAAIAEQCCEAQsCClAGnKQAAIQEgACABEAohABApIQEgACABEAchACAACxMBAX4QMyEAQriFlAGnIAA3AAALLgECfkK4hZQBpykAACEAQriClAGnKQAAIQEgACABU60hACAAQgFWBEAQBAsgAAuhBwEDfkIAIQBCwIWUAacgADcAAEIBIQBCwIKUAacgADcAAEIAIQBCyIWUAacgADcAAAJAA0AQIELIhZQBpykAACEAQsiClAGnKQAAIQEgACABU60hACAAUA0BQsCFlAGnKQAAIQBC+IOUAacpAAAhASAAIAEQCiEAQsCFlAGnIAA3AABCwIKUAacpAAAhAEL4g5QBpykAACEBIAAgARAKIQBCwIKUAacgADcAABA0QgAhAELQhZQBpyAANwAAQsCFlAGnKQAAIQBCmIWUAacpAAAhARAlIQIgASACEAohASAAIAEQByEAQriClAGnIAA3AAACQANAECAQNSEAIABQrSEAIABQDQFCuIKUAacpAAAhAELAhZQBpyAANwAAQoCClAGnKQAAIQBCASEBIAAgARAHIQBCCSEBIAAgARAMIQBCgIKUAacgADcAAELQhZQBpykAACEAQgEhASAAIAEQByEAQtCFlAGnIAA3AABC0IWUAacpAAAhAEIJIQEgACABU60hACAAEBdCwIWUAacpAAAhAEKYhZQBpykAACEBECUhAiABIAIQCiEBIAAgARAHIQBCuIKUAacgADcAAAwACwtCuIKUAacpAAAhAELAhZQBpykAACEBIAAgARAIIQBCmIWUAacgADcAAELIhZQBpykAACEAQgUhASAAIAEQCiEAQhghASAAIAEQByEAQtiFlAGnIAA3AABCgIKUAacpAAAhAELYhZQBpykAACEBIAAgARAWECQhAELYhZQBpykAACEBQgEhAiABIAIQByEBIAAgARAWQsCFlAGnKQAAIQBC2IWUAacpAAAhAUICIQIgASACEAchASAAIAEQFkK4gpQBpykAACEAQtiFlAGnKQAAIQFCAyECIAEgAhAHIQEgACABEBZCwIKUAacpAAAhAELYhZQBpykAACEBQgQhAiABIAIQByEBIAAgARAWQsiFlAGnKQAAIQBCACEBIAAgAVGtIQAgAFBFBEBC0IWUAacpAAAhAEIUIQEgACABEBZC0ISUAacpAAAhACAAUEUEQEIJIQBCgIKUAacpAAAhASAAIAEQCCEAQuCFlAGnIAA3AAAFQoCClAGnKQAAIQBCASEBIAAgARAHIQBC4IWUAacgADcAAAtC4IWUAacpAAAhAEIVIQEgACABEBYQJCEAQuiFlAGnIAA3AAALQsiFlAGnKQAAIQBCASEBIAAgARAHIQBCyIWUAacgADcAAAwACwsLsR4BBH5CCiEAIAAQFSEAQgEhASAAIAEQCCEAQvCFlAGnIAA3AABC8IWUAacpAAAhAEIAIQEgACABWa0hAELwhZQBpykAACEBQgwhAiABIAJTrSEBIAAgAYMhACAAEBdCACEAQviFlAGnIAA3AABCCyEAQoCGlAGnIAA3AAACQANAECBC+IWUAacpAAAhAEIJIQEgACABU60hACAAUA0BQviFlAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBCwIOUAacpAAAhAEKIhpQBpyAANwAAQsiDlAGnKQAAIQBCkIaUAacgADcAAAVCgIaUAacpAAAhACAAEBUhAEKIhpQBpyAANwAAQoCGlAGnKQAAIQBCASEBIAAgARAHIQAgABAVIQBCkIaUAacgADcAAEKAhpQBpykAACEAQgIhASAAIAEQByEAQoCGlAGnIAA3AAALQpCGlAGnKQAAIQBCACEBIAAgAVWtIQBCiIaUAacpAAAhAUIAIQIgASACWa0hASAAIAGDIQAgABAXQoiGlAGnKQAAIQBC6AIhAUKQhpQBpykAACECIAEgAhAKIQEgACABEAwhAEKIhpQBpyAANwAAQviFlAGnKQAAIQBCACEBIAAgAVGtIQAgAFBFBEBCiIaUAacpAAAhAEKYhpQBpyAANwAAQpCGlAGnKQAAIQBCoIaUAacgADcAAAtCiIaUAacpAAAhAEIeIQFCkIaUAacpAAAhAiABIAIQCiEBIAAgARALIQBCqIaUAacgADcAAEKohpQBpykAACEAQviFlAGnKQAAIQFCwAAhAiABIAIQByEBIAAgARAfQqiGlAGnKQAAIQBC+IWUAacpAAAhAULEACECIAEgAhAHIQEgACABEBZCASEAQviFlAGnKQAAIQEgACABEA0hAEKwhpQBpyAANwAAQqiGlAGnKQAAIQBCICEBIAAgARAHIQBCuIaUAacgADcAAEK4hpQBpykAACEAIAAQHiEAQrCGlAGnKQAAIQEgACABhCEAQriGlAGnKQAAIQEgACABEB9C+IWUAacpAAAhAEIHIQEgACABU60hACAAUEUEQEKohpQBpykAACEAQgYhASAAIAEQByEAQgwhASAAIAEQDCEAQiwhASAAIAEQByEAQriGlAGnIAA3AABCuIaUAacpAAAhACAAEB4hAEKwhpQBpykAACEBIAAgAYQhAEK4hpQBpykAACEBIAAgARAfQgAhAELAhpQBpyAANwAAQviFlAGnKQAAIQBCAiEBIAAgAVGtIQAgAFBFBEBCAyEAQsCGlAGnIAA3AAALQviFlAGnKQAAIQBCBCEBIAAgAVGtIQAgAFBFBEBCBCEAQsCGlAGnIAA3AAALQviFlAGnKQAAIQBCBiEBIAAgAVGtIQAgAFBFBEBCAiEAQsCGlAGnIAA3AAALQsCGlAGnKQAAIQAgAFBFBEBC+IWUAacpAAAhAEICIQEgACABUa0hACAAUEUEQEIHIQBCyIaUAacgADcAAAVC+IWUAacpAAAhAEIEIQEgACABUa0hACAAUEUEQEIIIQBCyIaUAacgADcAAAVCCSEAQsiGlAGnIAA3AAALC0KohpQBpykAACEAQsCGlAGnKQAAIQEgACABEAchAEIMIQEgACABEAwhAEIsIQEgACABEAchAEK4hpQBpyAANwAAQriGlAGnKQAAIQAgABAeIQBCsIaUAacpAAAhASAAIAGEIQBCuIaUAacpAAAhASAAIAEQH0KohpQBpykAACEAQsiGlAGnKQAAIQEgACABEAchAEIMIQEgACABEAwhAEIsIQEgACABEAchAEK4hpQBpyAANwAAQriGlAGnKQAAIQAgABAeIQBCsIaUAacpAAAhASAAIAGEIQBCuIaUAacpAAAhASAAIAEQHwsLQviFlAGnKQAAIQBCASEBIAAgARAHIQBC+IWUAacgADcAAAwACwtCACEAQtCGlAGnIAA3AAACQANAECBC0IaUAacpAAAhAEIYIQEgACABU60hACAAUA0BQtCGlAGnKQAAIQBCICEBIAAgARAHIQAgABAeIQBC0IaUAacpAAAhAUIsIQIgASACEAchASAAIAEQFkLQhpQBpykAACEAQgEhASAAIAEQByEAQtCGlAGnIAA3AAAMAAsLQpCFlAGnKQAAIQBC8IWUAacpAAAhASAAIAEQCCEAQgwhASAAIAEQDCEAQgEhASAAIAEQByEAQtiGlAGnIAA3AABC2IaUAacpAAAhAELNACEBIAAgARAWQpCFlAGnKQAAIQBCwQAhASABEB4hASAAIAEQCCEAQgwhASAAIAEQDCEAQgEhASAAIAEQByEAQs4AIQEgACABEBZCkIWUAacpAAAhAELAACEBIAEQHiEBIAAgARAIIQBCDCEBIAAgARAMIQBCASEBIAAgARAHIQBCzwAhASAAIAEQFkLqhdaimwEhAEKQhZQBpykAACEBQgMhAiABIAIQCiEBIAAgARAOIQBCByEBIAAgAYMhAELghpQBpyAANwAAQuCGlAGnKQAAIQBC0AAhASAAIAEQFkLghpQBpykAACEAQsAAIQEgACABEAchACAAEB4hAELRACEBIAAgARAWQuqF1qKbASEAQuiFlAGnKQAAIQFCAyECIAEgAhAKIQEgACABEA4hAEIHIQEgACABgyEAQuiGlAGnIAA3AABC6IaUAacpAAAhAELSACEBIAAgARAWQsCDlAGnKQAAIQBC6AIhAULIg5QBpykAACECIAEgAhAKIQEgACABEAwhAELwhpQBpyAANwAAQpiGlAGnKQAAIQBCtAEhAUKghpQBpykAACECIAEgAhAKIQEgACABEAchAELoAiEBQqCGlAGnKQAAIQIgASACEAohASAAIAEQDCEAQviGlAGnIAA3AABC8IaUAacpAAAhAELIg5QBpykAACEBQpiGlAGnKQAAIQJCoIaUAacpAAAhAyAAIAEgAiADEBEhAEKAh5QBpyAANwAAQpiGlAGnKQAAIQBCoIaUAacpAAAhAULwhpQBpykAACECQsiDlAGnKQAAIQMgACABIAIgAxARIQBCiIeUAacgADcAAELwhpQBpykAACEAQsiDlAGnKQAAIQFC+IaUAacpAAAhAkKghpQBpykAACEDIAAgASACIAMQESEAQpCHlAGnIAA3AABC+IaUAacpAAAhAEKghpQBpykAACEBQvCGlAGnKQAAIQJCyIOUAacpAAAhAyAAIAEgAiADEBEhAEKYh5QBpyAANwAAQgAhAEKgh5QBpyAANwAAQoCHlAGnKQAAIQBCiIeUAacpAAAhASAAIAGEIQBCkIeUAacpAAAhAUKYh5QBpykAACECIAEgAoQhASAAIAGDIQAgAFBFBEBCAiEAQqCHlAGnIAA3AABCmIaUAacpAAAhAEL4hpQBpykAACEBIAAgAVOtIQAgAFBFBEBCiIeUAacpAAAhAEKQh5QBpykAACEBIAAgAYMhACAAUEUEQEIBIQBCoIeUAacgADcAAAsFQoiHlAGnKQAAIQBCkIeUAacpAAAhASAAIAGEIQAgAFBFBEBCASEAQqCHlAGnIAA3AAALCwtCGyEAIAAQFSEAIABQRQRAQgAhAEKgh5QBpyAANwAAC0Kgh5QBpykAACEAQtMAIQEgACABEBZCMCEAQqiHlAGnIAA3AABCxQMhAEKwh5QBpyAANwAAQqCHlAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBCqIeUAacpAAAhAEICIQEgACABhCEAQqiHlAGnIAA3AAALQqCHlAGnKQAAIQBCAiEBIAAgAVGtIQAgAFBFBEBCsIeUAacpAAAhAEICIQEgACABhCEAQrCHlAGnIAA3AAALQsMAIQAgABAeIQBCICEBIAAgARAHIQAgABAeIQBCuIeUAacgADcAAEIbIQAgABAVIQAgAFCtIQAgAFBFBEBCuIeUAacpAAAhAEKwh5QBpykAACEBIAAgAYMhACAAUEUEQEKwh5QBpykAACEAQgghASAAIAGEIQBCsIeUAacgADcAAAVCuIeUAacpAAAhAEICIQEgACABgyEAQgAhASAAIAFSrSEAQqCHlAGnKQAAIQFCACECIAEgAlGtIQEgACABgyEAIABQrSEAIABQRQRAQqiHlAGnKQAAIQBCCCEBIAAgAYQhAEKoh5QBpyAANwAACwsLQqiHlAGnKQAAIQBC1AAhASAAIAEQFkKwh5QBpykAACEAQtUAIQEgACABEBZC/wMhAEKoh5QBpykAACEBQrCHlAGnKQAAIQIgASAChCEBIAAgAYUhAELWACEBIAAgARAWQgAhAELAh5QBpyAANwAAQtiGlAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBCkIWUAacpAAAhAEIGIQEgACABU60hACAAUEUEQEKBiICAiIDAACEAQsiHlAGnIAA3AAAFQsCAgICCgIACIQBCyIeUAacgADcAAAtCyIeUAacpAAAhAEKQhZQBpykAACEBQgYhAiABIAIQDCEBQgkhAiABIAIQCiEBIAAgARAOIQBC/wMhASAAIAGDIQBCASEBQuCGlAGnKQAAIQIgASACEA0hASAAIAGEIQBCkIWUAacpAAAhAUIgIQIgASACEAchASABEB4hASAAIAGDIQBCwIeUAacgADcAAAtCwIeUAacpAAAhAELXACEBIAAgARAWQtCDlAGnKQAAIQBCBSEBIAAgAVGtIQAgAFBFBEBC8IOUAacpAAAhAEIMIQEgACABEAshAEIBIQEgACABgyEAQgghASAAIAEQCiEAQoCClAGnIAA3AABC8IGUAacpAAAhAELQh5QBpyAANwAAQvCDlAGnKQAAIQBC8IGUAacgADcAABAiIQBC+IGUAacgADcAABAkIQBC2ISUAacgADcAAEIIIQBCgIKUAacpAAAhASAAIAEQCCEAQoCClAGnIAA3AAAQJCEAQuCElAGnIAA3AABC0IeUAacpAAAhAELwgZQBpyAANwAAECIhAEL4gZQBpyAANwAAC0LYhJQBpykAACEAQiAhASAAIAEQByEAIAAQHiEAQtiHlAGnIAA3AABC4ISUAacpAAAhAEIgIQEgACABEAchACAAEB4hAELgh5QBpyAANwAAQtiHlAGnKQAAIQBC2AAhASAAIAEQFkLgh5QBpykAACEAQtkAIQEgACABEBYLaQEDfkLYh5QBpykAACEAQrCHlAGnKQAAIQEgACABgyEAQgAhASAAIAFSrSEAQuCHlAGnKQAAIQFCsIeUAacpAAAhAiABIAKDIQFCACECIAEgAlKtIQEgACABgyEAIABCAVYEQBAECyAAC8YCAQN+QgAhAELoh5QBpyAANwAAQtCClAGnKQAAIQBCqIeUAacpAAAhASAAIAGDIQAgAFBFBEBCASEAQuiHlAGnIAA3AAALQtCClAGnKQAAIQBCsIeUAacpAAAhASAAIAGDIQAgAFBFBEBCAiEAQuiHlAGnIAA3AAALQtCClAGnKQAAIQBCqIeUAacpAAAhAUKwh5QBpykAACECIAEgAoQhAUL/AyECIAEgAoUhASAAIAGDIQAgAFBFBEBCAyEAQuiHlAGnIAA3AAALQtCClAGnKQAAIQBCqIeUAacpAAAhASAAIAGDIQBCACEBIAAgAVKtIQBC0IKUAacpAAAhAUKwh5QBpykAACECIAEgAoMhAUIAIQIgASACUq0hASAAIAGDIQAgAFBFBEBCBCEAQuiHlAGnIAA3AAALQuiHlAGnKQAAIQAgAAsiAQF+QgAhAELwh5QBpyAANwAAQgAhAEL4h5QBpyAANwAAC0UBA35C8IeUAacpAAAhAEICIQEgACABUa0hAEL4h5QBpykAACEBQgIhAiABIAJRrSEBIAAgAYMhACAAQgFWBEAQBAsgAAtFAQN+QvCHlAGnKQAAIQBCACEBIAAgAVGtIQBC+IeUAacpAAAhAUIBIQIgASACUa0hASAAIAGDIQAgAEIBVgRAEAQLIAALrAcBA34QOCEAQtoAIQEgACABEBZCASEAQuCGlAGnKQAAIQEgACABEA0hAELQgpQBpyAANwAAEDkhAELbACEBIAAgARAWQpCFlAGnKQAAIQBCICEBIAAgARAHIQAgABAeIQBC0IKUAacgADcAABA5IQBC3AAhASAAIAEQFkLQgpQBpykAACEAQgEhAULghpQBpykAACECIAEgAhANIQEgACABhCEAQtCClAGnIAA3AAAQOSEAQt0AIQEgACABEBZC2IeUAacpAAAhAELgh5QBpykAACEBIAAgAYQhAELQgpQBpyAANwAAEDkhAELeACEBIAAgARAWQtiHlAGnKQAAIQBCxQEhASAAIAGDIQAgAHshAELfACEBIAAgARAWQuCHlAGnKQAAIQBCxQEhASAAIAGDIQAgAHshAELgACEBIAAgARAWEDpC6IaUAacpAAAhAEIYIQEgACABEAchACAAEB4hAELghpQBpykAACEBQgIhAiABIAIQCiEBIAAgARAOIQBCAyEBIAAgAYMhAELwh5QBpyAANwAAQuCGlAGnKQAAIQBCGCEBIAAgARAHIQAgABAeIQBC6IaUAacpAAAhAUICIQIgASACEAohASAAIAEQDiEAQgMhASAAIAGDIQBCgIiUAacgADcAAEIBIQBC6IaUAacpAAAhASAAIAEQDSEAQtCClAGnIAA3AAAQOSEAQviHlAGnIAA3AABC+IeUAacpAAAhAEKIiJQBpyAANwAAEDshACAAUEUEQEIBIQBCiIiUAacgADcAAAsQPCEAIABQRQRAQgIhAEKIiJQBpyAANwAAC0Lwh5QBpykAACEAQoCIlAGnKQAAIQFCAiECIAEgAhANIQEgACABhCEAQviHlAGnKQAAIQFCBCECIAEgAhANIQEgACABhCEAQoiIlAGnKQAAIQFCByECIAEgAhANIQEgACABhCEAQpCIlAGnIAA3AABC2IeUAacpAAAhAELQgpQBpyAANwAAQpCIlAGnKQAAIQAQOSEBQgohAiABIAIQDSEBIAAgAYQhAEKQiJQBpyAANwAAQuCHlAGnKQAAIQBC0IKUAacgADcAAEKQiJQBpykAACEAEDkhAUINIQIgASACEA0hASAAIAGEIQBC/gAhASAAIAEQFkKQhZQBpykAACEAQiAhASAAIAEQByEAIAAQHiEAQgEhAULghpQBpykAACECIAEgAhANIQEgACABhCEAQv8AIQEgACABgyEAQv8AIQEgACABEBYLOgEDfkKHtdSjwrMEIQBCgIKUAacpAAAhAUIFIQIgASACEAohASAAIAEQDiEAQh8hASAAIAGDIQAgAAs4AQN+QtigyKM2IQBCgIKUAacpAAAhAUIEIQIgASACEAohASAAIAEQDiEAQg8hASAAIAGDIQAgAAubCgEDfkLwhpQBpykAACEAQgMhASAAIAEQCiEAQuCDlAGnIAA3AABCyIOUAacpAAAhAEIoIQEgACABEAohAELog5QBpyAANwAAQuCDlAGnKQAAIQBC6IOUAacpAAAhASAAIAEQCyEAQgkhASAAIAEQDCEAQoCClAGnIAA3AABC4IOUAacpAAAhAELog5QBpykAACEBIAAgARAMIQBCgISUAacgADcAAEKAhJQBpykAACEAQuiDlAGnKQAAIQEgACABEA8hAEKohJQBpyAANwAAQoCElAGnKQAAIQBCqISUAacpAAAhASAAIAEQCyEAQoCElAGnIAA3AABC6IOUAacpAAAhAEKohJQBpykAACEBIAAgARALIQBCiISUAacgADcAABA+IQBCiISUAacpAAAhASAAIAEQDyEAQqiElAGnIAA3AABCgISUAacpAAAhABA+IQFCqISUAacpAAAhAiABIAIQCyEBIAAgARAKIQBC4IGUAacgADcAAEKIhJQBpykAACEAQqiElAGnKQAAIQEgACABEAshAELogZQBpyAANwAAQtCDlAGnKQAAIQBCBSEBIAAgAVGtIQAgAFBFBEBC2IGUAacpAAAhAEKx9QghASAAIAEQDyEAQqiElAGnIAA3AABC2IGUAacpAAAhAEKohJQBpykAACEBIAAgARALIQBC2IGUAacgADcAAELQgZQBpykAACEAQrH1CCEBQqiElAGnKQAAIQIgASACEAshASAAIAEQCiEAQtCBlAGnIAA3AABC0IGUAacpAAAhAEKA5QghASAAIAEQDyEAQqiElAGnIAA3AABC0IGUAacpAAAhAEKohJQBpykAACEBIAAgARALIQBC0IGUAacgADcAAELYgZQBpykAACEAQoDlCCEBQqiElAGnKQAAIQIgASACEAshASAAIAEQCiEAQtiBlAGnIAA3AAALECpCuIOUAacpAAAhAEL4ACEBIAAgARALIQBC+AAhASAAIAEQCiEAQriElAGnIAA3AAACQANAECBCuIOUAacpAAAhAEK4hJQBpykAACEBIAAgARAIIQAQPiEBIAAgAVmtIQAgAFANAUK4hJQBpykAACEAED4hASAAIAEQByEAQriElAGnIAA3AABCgIKUAacpAAAhAEIBIQEgACABEAchAEIJIQEgACABEAwhAEKAgpQBpyAANwAADAALC0LggZQBpykAACEAQuEAIQEgACABEBZC6IGUAacpAAAhAELiACEBIAAgARAWED8hAELjACEBIAAgARAWQriElAGnKQAAIQBC5AAhASAAIAEQFhA+IQBCmIWUAacgADcAAEK4hJQBpykAACEAQpiFlAGnKQAAIQEgACABEAchAELlACEBIAAgARAWQgAhAELAhZQBpyAANwAAQvgAIQBCwIKUAacgADcAABA0QpiFlAGnKQAAIQAQPiEBIAAgARAKIQBCuIKUAacgADcAAAJAA0AQIBA1IQAgAFCtIQAgAFANAUK4gpQBpykAACEAQsCFlAGnIAA3AABCgIKUAacpAAAhAEIBIQEgACABEAchAEIJIQEgACABEAwhAEKAgpQBpyAANwAAQsCFlAGnKQAAIQBCmIWUAacpAAAhARA+IQIgASACEAohASAAIAEQByEAQriClAGnIAA3AAAMAAsLED8hAELmACEBIAAgARAWQsCFlAGnKQAAIQBC5wAhASAAIAEQFkK4gpQBpykAACEAQugAIQEgACABEBYLpwUBA35CyISUAacpAAAhAELwgZQBpyAANwAAQqiFlAGnKQAAIQBC+IGUAacgADcAAEKIhZQBpykAACEAQoCClAGnIAA3AABCoIWUAacpAAAhAEKYiJQBpyAANwAAAkADQBAgQoCClAGnKQAAIQBCCCEBIAAgAVOtIQAgAFANAUKAgpQBpykAACEAQgEhASAAIAEQByEAQoCClAGnIAA3AABCmIiUAacpAAAhABAlIQEgACABEAchAEKYiJQBpyAANwAADAALC0KYiJQBpykAACEAQukAIQEgACABEBYQJCEAQpiClAGnIAA3AABCByEAQoCClAGnIAA3AAAQJCEAQqiClAGnIAA3AABCACEAQoiClAGnIAA3AABCASEAQpCClAGnIAA3AAACQANAECBCiIKUAacpAAAhAEIFIQEgACABU60hACAAUA0BQsiElAGnKQAAIQBC8IGUAacgADcAABAnIQBC8IGUAacgADcAABAiIQBC+IGUAacgADcAAEIAIQBCgIKUAacgADcAABAkIQBCoIKUAacgADcAAEIBIQBCgIKUAacgADcAABAkIQBCsIKUAacgADcAAEKIgpQBpykAACEAQgQhASAAIAEQCiEAQuoAIQEgACABEAchAELYhZQBpyAANwAAQvCBlAGnKQAAIQBCASEBIAAgARAHIQBC2IWUAacpAAAhASAAIAEQFkKggpQBpykAACEAQtiFlAGnKQAAIQFCASECIAEgAhAHIQEgACABEBZCsIKUAacpAAAhAELYhZQBpykAACEBQgIhAiABIAIQByEBIAAgARAWEDEhAELYhZQBpykAACEBQgMhAiABIAIQByEBIAAgARAWQoiClAGnKQAAIQBCASEBIAAgARAHIQBCiIKUAacgADcAAAwACwsLrAEBA34QIRArECwQMkIJIQAgABAVIQBCyIKUAacgADcAAELIgpQBpykAACEAQgEhASAAIAFRrSEAQsiClAGnKQAAIQFCBCECIAEgAlGtIQEgACABhCEAIAAQFxA2QhshACAAEBUhAEIAIQEgACABWa0hAEIbIQEgARAVIQFCASECIAEgAletIQEgACABgyEAIAAQF0IKIQAgABAVIQAgAFBFBEAQNxA9EEAQQQsLNABCAKckAEKAAqdCAKdCgAin/AsAQsjxkwGnQgCnQtgWp/wLAELI8ZMBp0KQzgA3AAAQQgscACAAQv8BVgRAEAQLIABCCH5CqIiUAXynKQAACx4AIAFC/wFWBEAQBAsgAUIIfkKoiJQBfKcgADcAAAslAQF+QqCIlAGnKQAAIQAgAFAEQBAGC0KgiJQBpyAAQgF9NwAACx4BAX5CCCEBIAAgARAKIQBCACEBIAAgARAHIQAgAAsQACAAEEchACAAEBshACAACw4AIAEQRyEBIAAgARAaCxgBAX5CICEBIAAgARAHIQAgABBIIQAgAAtWAEKomJQBpyABNwAAQrCYlAGnIAA3AABCsJiUAacpAAAhAEKomJQBpykAACEBIAAgAVOtIQAgAFBFBEBCsJiUAacpAAAhAAVCqJiUAacpAAAhAAsgAAtWAEK4mJQBpyABNwAAQsCYlAGnIAA3AABCwJiUAacpAAAhAEK4mJQBpykAACEBIAAgAVWtIQAgAFBFBEBCwJiUAacpAAAhAAVCuJiUAacpAAAhAAsgAAtSAQF+QsiYlAGnIAA3AABCyJiUAacpAAAhAEIAIQEgACABU60hACAAUEUEQEIAIQBCyJiUAacpAAAhASAAIAEQCCEABULImJQBpykAACEACyAAC9gBAELQmJQBpyABNwAAQtiYlAGnIAA3AABC0JiUAacpAAAhAEIAIQEgACABWa0hACAAEBcCQANAEEZC0JiUAacpAAAhACAAUA0BQtiYlAGnKQAAIQAgABAYIQAgABAXQtiYlAGnKQAAIQAgABAYIQBC/AAhASAAIAFRrSEAIABQRQRAQtCYlAGnKQAAIQBCASEBIAAgARAIIQBC0JiUAacgADcAAAtC2JiUAacpAAAhAEIBIQEgACABEAchAELYmJQBpyAANwAADAALC0LYmJQBpykAACEAIAALkQIBAn5CACEAQoAgIQEgACABEAchAELgmJQBpyAANwAAQuCYlAGnKQAAIQBCgAIhASABEEghASAAIAEQByEAQuiYlAGnIAA3AABCACEAQrDhBCEBIAAgARAHIQBC8JiUAacgADcAAEIAIQBC+JiUAacgADcAAEIAIQBCgJmUAacgADcAAEIAIQBCiJmUAacgADcAAEIAIQBCkJmUAacgADcAAEIAIQBCmJmUAacgADcAAEIAIQBCoJmUAacgADcAAEIAIQBCqJmUAacgADcAAEIAIQBCsJmUAacgADcAAEIAIQBCwJoMIQEgACABEAchAEK4mZQBpyAANwAAQriZlAGnKQAAIQBCwJmUAacgADcAAAsXAQF+QuCYlAGnKQAAIQAgABAYIQAgAAtIAQJ+QuCYlAGnKQAAIQBC6JiUAacpAAAhASAAIAFTrSEAIAAQF0LgmJQBpykAACEAQgEhASAAIAEQByEAQuCYlAGnIAA3AAALFgEBfhBQIQEgACABUa0hACAAEBcQUQuCAQECfkLImZQBpyAANwAAQsiZlAGnKQAAIQBCICEBIAAgAVGtIQBCyJmUAacpAAAhAUIJIQIgASACUa0hASAAIAGEIQBCyJmUAacpAAAhAUINIQIgASACUa0hASAAIAGEIQBCyJmUAacpAAAhAUIKIQIgASACUa0hASAAIAGEIQAgAAsfAQF+AkADQBBGEFAhACAAEFMhACAAUA0BEFEMAAsLC0YBAn5C0JmUAacgADcAAELQmZQBpykAACEAQjAhASAAIAFZrSEAQtCZlAGnKQAAIQFCOSECIAEgAletIQEgACABgyEAIAALNwEBfkLwmJQBpykAACEBIAAgARAZQvCYlAGnKQAAIQBCASEBIAAgARAHIQBC8JiUAacgADcAAAsaAQF+QvCYlAGnKQAAIQBC2JmUAacgADcAAAsMAQF+QgAhACAAEFYL0gQBA35CIiEAIAAQUhBXAkADQBBGEFAhAEIiIQEgACABUq0hACAAUA0BEFAhAEIgIQEgACABWa0hABBQIQFC/wAhAiABIAJTrSEBIAAgAYMhACAAEBcQUCEAQtwAIQEgACABUa0hACAAUEUEQBBREFAhAEL1ACEBIAAgAVGtIQAgAFBFBEAQUUIAIQBC4JmUAacgADcAAEIEIQBC6JmUAacgADcAAAJAA0AQRkLomZQBpykAACEAIABQDQEQUCEAIAAQVSEAIABQRQRAEFAhAEIwIQEgACABEAghAAUQUCEAQiAhASAAIAGEIQBC4QAhASAAIAEQCCEAQvCZlAGnIAA3AABC8JmUAacpAAAhAEIAIQEgACABWa0hAELwmZQBpykAACEBQgUhAiABIAJTrSEBIAAgAYMhACAAEBdC8JmUAacpAAAhAEIKIQEgACABEAchAAtC4JmUAacpAAAhAUIQIQIgASACEAohASAAIAEQByEAQuCZlAGnIAA3AAAQUULomZQBpykAACEAQgEhASAAIAEQCCEAQuiZlAGnIAA3AAAMAAsLQuCZlAGnKQAAIQBCICEBIAAgAVmtIQBC4JmUAacpAAAhAUL/ACECIAEgAlOtIQEgACABgyEAIAAQF0LgmZQBpykAACEAIAAQVgUQUCEAQiIhASAAIAFRrSEAEFAhAULcACECIAEgAlGtIQEgACABhCEAEFAhAUIvIQIgASACUa0hASAAIAGEIQAgABAXEFAhACAAEFYQUQsFEFAhACAAEFYQUQsMAAsLEFEQWAssAQJ+QhghASAAIAEQCiEAQgAhAULwogQhAiABIAIQByEBIAAgARAHIQAgAAu6AgEBfkL4mZQBpyABNwAAQoCalAGnIAA3AABCACEAQoialAGnIAA3AABCACEAQpCalAGnIAA3AAACQANAEEZCiJqUAacpAAAhAEKgmZQBpykAACEBIAAgAVOtIQAgAFANAUKImpQBpykAACEAIAAQWiEAQpialAGnIAA3AABCmJqUAacpAAAhACAAEBshAEKAmpQBpykAACEBIAAgAVGtIQBCmJqUAacpAAAhAUIIIQIgASACEAchASABEBshAUL4mZQBpykAACECIAEgAhAcIQEgACABgyEAIABQRQRAQpialAGnKQAAIQBCECEBIAAgARAHIQAgABAbIQBCkJqUAacgADcAAAtCiJqUAacpAAAhAEIBIQEgACABEAchAEKImpQBpyAANwAADAALC0KQmpQBpykAACEAIAALNwEBfkIAIQFCoJqUAacgATcAAEKompQBpyAANwAAQgAhAEKompQBpykAACEBIAAgARBbIQAgAAvsAgEDfkKgmZQBpykAACEAQoABIQEgACABU60hACAAEBdCgJmUAacpAAAhAEKwmpQBpyAANwAAAkADQBBGQrCalAGnKQAAIQAgABAYIQAgAFANAUKwmpQBpykAACEAIAAQGCEAQvwAIQEgACABUq0hACAAEBdCsJqUAacpAAAhAEIBIQEgACABEAchAEKwmpQBpyAANwAADAALC0Ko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IAA3AAAMAAsLC4UBAQJ+QpCZlAGnKQAAIQAgABBNIQBCmJmUAacpAAAhASAAIAEQDyEAQvCalAGnIAA3AABCkJmUAacpAAAhAELwmpQBpykAACEBIAAgARALIQBCkJmUAacgADcAAEKYmZQBpykAACEAQvCalAGnKQAAIQEgACABEAshAEKYmZQBpyAANwAAC+kHAQJ+QviYlAGnIAA3AABC+JiUAacpAAAhACAAEBdC+JiUAacpAAAhACAAEBghAEItIQEgACABUa0hAEL4mpQBpyAANwAAQviYlAGnKQAAIQBC+JqUAacpAAAhASAAIAEQByEAQviYlAGnIAA3AAAQZkLompQBpykAACEAQpCZlAGnIAA3AABCASEAQpiZlAGnIAA3AABC+JiUAacpAAAhACAAEBghAEIvIQEgACABUa0hACAAUEUEQEL4mJQBpykAACEAQgEhASAAIAEQByEAQviYlAGnIAA3AAAQZkLompQBpykAACEAQpiZlAGnIAA3AABCmJmUAacpAAAhACAAEBcFQviYlAGnKQAAIQAgABAYIQBCLiEBIAAgAVGtIQAgAFBFBEBC+JiUAacpAAAhAEIBIQEgACABEAchAEL4mJQBpyAANwAAQviYlAGnKQAAIQAgABAYIQAgABBVIQAgABAXAkADQBBGQviYlAGnKQAAIQAgABAYIQAgABBVIQAgAFANAUKQmZQBpykAACEAQgohASAAIAEQCiEAQviYlAGnKQAAIQEgARAYIQFCMCECIAEgAhAIIQEgACABEAchAEKQmZQBpyAANwAAQpiZlAGnKQAAIQBCCiEBIAAgARAKIQBCmJmUAacgADcAAEL4mJQBpykAACEAQgEhASAAIAEQByEAQviYlAGnIAA3AAAMAAsLC0L4mJQBpykAACEAIAAQGCEAQiAhASAAIAGEIQBC5QAhASAAIAFRrSEAIABQRQRAQviYlAGnKQAAIQBCASEBIAAgARAHIQBC+JiUAacgADcAAEL4mJQBpykAACEAIAAQGCEAQi0hASAAIAFRrSEAQoCblAGnIAA3AABCgJuUAacpAAAhAEL4mJQBpykAACEBIAEQGCEBQishAiABIAJRrSEBIAAgAYQhACAAUEUEQEL4mJQBpykAACEAQgEhASAAIAEQByEAQviYlAGnIAA3AAALEGZC6JqUAacpAAAhAEISIQEgACABV60hACAAEBcCQANAEEZC6JqUAacpAAAhACAAUA0BQoCblAGnKQAAIQAgAFBFBEBCmJmUAacpAAAhAEIKIQEgACABEAohAEKYmZQBpyAANwAABUKQmZQBpykAACEAQgohASAAIAEQCiEAQpCZlAGnIAA3AAALQuialAGnKQAAIQBCASEBIAAgARAIIQBC6JqUAacgADcAAAwACwsLC0L4mJQBpykAACEAIAAQGCEAIABQrSEAIAAQF0L4mpQBpykAACEAIABQRQRAQgAhAEKQmZQBpykAACEBIAAgARAIIQBCkJmUAacgADcAAAsQZwswAQF+IAAQaEKYmZQBpykAACEAQgEhASAAIAFRrSEAIAAQF0KQmZQBpykAACEAIAALNgEBfiAAEGhCkJmUAacpAAAhACAAub0hAEKYmZQBpykAACEBIAG5vSEBIAC/IAG/o70hACAAC2EBAn5CwJmUAacpAAAhAUIAIQIgASACEAghAUKcvZIBIQIgASACU60hASABEBdCwJmUAacpAAAhASAAIAEQGULAmZQBpykAACEAQgEhASAAIAEQByEAQsCZlAGnIAA3AAALlwEBAn5CiJuUAacgADcAAAJAA0AQRkKIm5QBpykAACEAIAAQGCEAQgAhASAAIAFSrSEAQoiblAGnKQAAIQEgARAYIQFC/AAhAiABIAJSrSEBIAAgAYMhACAAUA0BQoiblAGnKQAAIQAgABAYIQAgABBrQoiblAGnKQAAIQBCASEBIAAgARAHIQBCiJuUAacgADcAAAwACwsLZAECfkKQm5QBpyAANwAAQpCblAGnKQAAIQBCACEBIAAgAVOtIQAgAFBFBEBCLSEAIAAQawtCkJuUAacpAAAhACAAEE0hAEIAIQFCsMwLIQIgASACEAchASAAIAEQHSEAIAAQbAu0AQEBfkKYm5QBpyABNwAAQgAhAUKwzAshAiABIAIQByEBIAAgARAdIQBCoJuUAacgADcAAAJAA0AQRkIAIQBCsMwLIQEgACABEAchAEKgm5QBpykAACEBIAAgARAIIQBCmJuUAacpAAAhASAAIAFTrSEAIABQDQFCMCEAIAAQa0KYm5QBpykAACEAQgEhASAAIAEQCCEAQpiblAGnIAA3AAAMAAsLQqCblAGnKQAAIQAgABBsC0kBAX5CACEAQqiblAGnIAA3AABCACEAQrCblAGnIAA3AABCsJmUAacpAAAhACAAUEUEQELcvpIBIQAgABBsBUL7ACEAIAAQawsLdwECfkKom5QBpykAACEAQgAhASAAIAFRrSEAIAAQF0KwmZQBpykAACEAIABQRQRAQue+kgEhACAAEGwFQv0AIQAgABBrC0IKIQAgABBrQsCZlAGnKQAAIQBCuJmUAacpAAAhASAAIAEQCCEAQoECIQEgACABEEkLDQBCsJuUAacgADcAAAuhAgEDfkKom5QBpykAACEAQiAhASAAIAFTrSEAIAAQF0KwmZQBpykAACEAIABQRQRAQrCblAGnKQAAIQAgAFCtIQAgAFBFBEBC876SASEAQrCblAGnIAA3AAALQjwhACAAEGtCsJuUAacpAAAhACAAEGxCPiEAIAAQa0Kwm5QBpykAACEAQqiblAGnKQAAIQFC0gEhAiABIAIQByEBIAAgARBFBUKom5QBpykAACEAIAAQRCEAIABQRQRAQiwhACAAEGsLQgEhAEKom5QBpykAACEBIAAgARBFQrCblAGnKQAAIQAgAFBFBEBCIiEAIAAQa0Kwm5QBpykAACEAIAAQbEIiIQAgABBrQjohACAAEGsLC0IAIQBCsJuUAacgADcAAAtLAQJ+QrCZlAGnKQAAIQAgAFBFBEBC+L6SASEAIAAQbEKom5QBpykAACEAQtIBIQEgACABEAchACAAEEQhACAAEGxCPiEAIAAQawsLOwECfkKom5QBpykAACEAQgEhASAAIAEQByEAQqiblAGnIAA3AABCACEAQqiblAGnKQAAIQEgACABEEULQQECfkKom5QBpykAACEAQgEhASAAIAEQCCEAQqiblAGnIAA3AABCqJuUAacpAAAhAEIAIQEgACABWa0hACAAEBcLKQEBfhByQrCZlAGnKQAAIQAgAFCtIQAgAFBFBEBC+wAhACAAEGsLEHQLKQEBfhByQrCZlAGnKQAAIQAgAFCtIQAgAFBFBEBC2wAhACAAEGsLEHQLKQEBfhB1QrCZlAGnKQAAIQAgAFCtIQAgAFBFBEBC/QAhACAAEGsLEHMLKQEBfhB1QrCZlAGnKQAAIQAgAFCtIQAgAFBFBEBC3QAhACAAEGsLEHMLCAAgABBxEHYLCAAgABBxEHcLJAEBfkKwmZQBpykAACEAIABQrSEAIABQRQRAQiIhACAAEGsLCwYAEHIQfAsGABB8EHMLCgAQfSAAEGwQfgsKABByIAAQbRBzCyAAEHIgAFBFBEBC+76SASEABUKAv5IBIQALIAAQbBBzCxMBAX4QckKGv5IBIQAgABBsEHMLIABCuJuUAacgATcAACAAEHFCuJuUAacpAAAhACAAEH8LIQBCuJuUAacgATcAACAAEHFCuJuUAacpAAAhACAAEIABCyEAQriblAGnIAE3AAAgABBxQriblAGnKQAAIQAgABCBAQtiAEKYmZQBpyABNwAAQpCZlAGnIAA3AAAQZxB9QpCZlAGnKQAAIQAgABBtQpiZlAGnKQAAIQBCASEBIAAgAVKtIQAgAFBFBEBCLyEAIAAQa0KYmZQBpykAACEAIAAQbQsQfguRAQEBfkLAm5QBpyAANwAAEHJCwJuUAacpAAAhAEIAIQEgACABU60hACAAUEUEQEItIQAgABBrC0LAm5QBpykAACEAIAAQTSEAQoCU69wDIQEgACABEAshACAAEG1CLiEAIAAQa0LAm5QBpykAACEAIAAQTSEAQoCU69wDIQEgACABEAwhAEIJIQEgACABEG4Qcwt+AQN+QsiblAGnIAA3AABCyJuUAacpAAAhAEIEIQEgACABEAwhACAAUK0hAELIm5QBpykAACEBQuQAIQIgASACEAwhAUIAIQIgASACUq0hAULIm5QBpykAACECQpADIQMgAiADEAwhAiACUK0hAiABIAKEIQEgACABgyEAIAALlAEBAX5C0JuUAacgATcAAELYm5QBpyAANwAAQtCblAGnKQAAIQBCAiEBIAAgAVGtIQAgAFBFBEBCHCEAQtiblAGnKQAAIQEgARCIASEBIAAgARAHIQAFQtUVIQBC0JuUAacpAAAhAUIBIQIgASACEAghASAAIAEQDiEAQgEhASAAIAGDIQBCHiEBIAAgARAHIQALIAALXgEBfkIAIQBC4JuUAacgADcAAEIAIQBC6JuUAacgADcAAEIAIQBC8JuUAacgADcAAEIAIQBC+JuUAacgADcAAEIAIQBCgJyUAacgADcAAEIAIQBCiJyUAacgADcAAAv7AgEDfkIOIQBC6JuUAacpAAAhASAAIAEQCCEAQgwhASAAIAEQCyEAQpCclAGnIAA3AABC4JuUAacpAAAhAELAJSEBIAAgARAHIQBCkJyUAacpAAAhASAAIAEQCCEAQpiclAGnIAA3AABC6JuUAacpAAAhAEKQnJQBpykAACEBQgwhAiABIAIQCiEBIAAgARAHIQBCAyEBIAAgARAIIQBCoJyUAacgADcAAELwm5QBpykAACEAQpkBIQFCoJyUAacpAAAhAiABIAIQCiEBQgIhAiABIAIQByEBQgUhAiABIAIQCyEBIAAgARAHIQBCmJyUAacpAAAhAULtAiECIAEgAhAKIQEgACABEAchAEKYnJQBpykAACEBQgQhAiABIAIQCyEBIAAgARAHIQBCmJyUAacpAAAhAULkACECIAEgAhALIQEgACABEAghAEKYnJQBpykAACEBQpADIQIgASACEAshASAAIAEQByEAQq36ASEBIAAgARAIIQAgAAvrAQECfkKonJQBpyAANwAAQgAhAEKwnJQBpyAANwAAAkADQBBGQqiclAGnKQAAIQAgAFANAUKInJQBpykAACEAIAAQGCEAIAAQVSEAIAAQF0KwnJQBpykAACEAQgohASAAIAEQCiEAQoiclAGnKQAAIQEgARAYIQFCMCECIAEgAhAIIQEgACABEAchAEKwnJQBpyAANwAAQoiclAGnKQAAIQBCASEBIAAgARAHIQBCiJyUAacgADcAAEKonJQBpykAACEAQgEhASAAIAEQCCEAQqiclAGnIAA3AAAMAAsLQrCclAGnKQAAIQAgAAtDAQF+QoiclAGnKQAAIQEgARAYIQEgACABUa0hACAAEBdCiJyUAacpAAAhAEIBIQEgACABEAchAEKInJQBpyAANwAAC54BAQN+QgIhACAAEIwBIQBCuJyUAacgADcAAEI6IQAgABCNAUICIQAgABCMASEAQsCclAGnIAA3AABCuJyUAacpAAAhAEIYIQEgACABU60hAELAnJQBpykAACEBQjwhAiABIAJTrSEBIAAgAYMhACAAEBdCuJyUAacpAAAhAEI8IQEgACABEAohAELAnJQBpykAACEBIAAgARAHIQAgAAvnBgEDfkKInJQBpyAANwAAQoiclAGnKQAAIQAgABAXQgQhACAAEIwBIQBC4JuUAacgADcAAEItIQAgABCNAUICIQAgABCMASEAQuiblAGnIAA3AABCLSEAIAAQjQFCAiEAIAAQjAEhAELwm5QBpyAANwAAQuCblAGnKQAAIQBCASEBIAAgAVmtIQBC6JuUAacpAAAhAUIBIQIgASACWa0hASAAIAGDIQBC6JuUAacpAAAhAUIMIQIgASACV60hASAAIAGDIQAgABAXQvCblAGnKQAAIQBCASEBIAAgAVmtIQBC8JuUAacpAAAhAULgm5QBpykAACECQuiblAGnKQAAIQMgAiADEIkBIQIgASACV60hASAAIAGDIQAgABAXQgAhAEL4m5QBpyAANwAAQgAhAEKAnJQBpyAANwAAQgAhAELInJQBpyAANwAAQoiclAGnKQAAIQAgABAYIQAgAFBFBEBC1AAhACAAEI0BEI4BIQBCPCEBIAAgARAKIQBC+JuUAacgADcAAEKInJQBpykAACEAIAAQGCEAQjohASAAIAFRrSEAIABQRQRAQjohACAAEI0BQgIhACAAEIwBIQBC0JyUAacgADcAAELQnJQBpykAACEAQjwhASAAIAFTrSEAIAAQF0L4m5QBpykAACEAQtCclAGnKQAAIQEgACABEAchAEL4m5QBpyAANwAAC0KInJQBpykAACEAIAAQGCEAIABQRQRAQgEhAELInJQBpyAANwAAQoiclAGnKQAAIQAgABAYIQBC2gAhASAAIAFRrSEAIABQRQRAQtoAIQAgABCNAQVCiJyUAacpAAAhACAAEBghAEItIQEgACABUa0hAELYnJQBpyAANwAAQticlAGnKQAAIQAgAFBFBEBCLSEABUIrIQALIAAQjQEQjgEhAEI8IQEgACABEAohAEKAnJQBpyAANwAAQoCclAGnKQAAIQBC4IkDIQEgACABV60hACAAEBdC2JyUAacpAAAhACAAUEUEQEIAIQBCgJyUAacpAAAhASAAIAEQCCEAQoCclAGnIAA3AAALCwsLQoiclAGnKQAAIQAgABAYIQAgAFCtIQAgABAXEIsBIQBCgKMFIQEgACABEAohAEL4m5QBpykAACEBIAAgARAHIQBC4JyUAacgADcAAAvDAQECfkKLv5IBIQAgABBcIQAgABCPAULgm5QBpykAACEAQuiclAGnIAA3AABC6JuUAacpAAAhAELwnJQBpyAANwAAQvCblAGnKQAAIQBC+JyUAacgADcAAEL4m5QBpykAACEAQoCdlAGnIAA3AABCgJyUAacpAAAhAEKInZQBpyAANwAAQuCclAGnKQAAIQBCkJ2UAacgADcAAELgnJQBpykAACEAQoCclAGnKQAAIQEgACABEAghAEKYnZQBpyAANwAAC3YBAX5C6JyUAacpAAAhASAAIAEQByEAQuCblAGnIAA3AABC8JyUAacpAAAhAELom5QBpyAANwAAQviclAGnKQAAIQBC8JuUAacgADcAABCLASEAQoCjBSEBIAAgARAKIQBCgJ2UAacpAAAhASAAIAEQByEAIAALoQIBAn5CyJyUAacpAAAhACAAEBdCkb+SASEAIAAQXCEAIAAQjwFCyJyUAacpAAAhACAAEBdCgJyUAacpAAAhAEKInZQBpykAACEBIAAgAVGtIQAgABAXQuCclAGnKQAAIQBCoJ2UAacgADcAAELgnJQBpykAACEAQpCdlAGnKQAAIQEgACABWa0hACAAEBdC4JuUAacpAAAhAELonJQBpykAACEBIAAgARAIIQBCqJ2UAacgADcAAEKonZQBpykAACEAIAAQkQEhAEKgnZQBpykAACEBIAAgAVWtIQAgAFBFBEBCqJ2UAacpAAAhAEIBIQEgACABEAghAEKonZQBpyAANwAAC0KonZQBpykAACEAQvgAIQEgACABU60hACAAEBcLuwUBA35CrPoBIQEgACABEAchAEKwnZQBpyAANwAAQrCdlAGnKQAAIQBCBCEBIAAgARAKIQBCAyEBIAAgARAHIQBCsfUIIQEgACABEAshAEK4nZQBpyAANwAAQrCdlAGnKQAAIQBCsfUIIQFCuJ2UAacpAAAhAiABIAIQCiEBQgQhAiABIAIQCyEBIAAgARAIIQBCwJ2UAacgADcAAELAnZQBpykAACEAQgQhASAAIAEQCiEAQgMhASAAIAEQByEAQrULIQEgACABEAshAELInZQBpyAANwAAQsCdlAGnKQAAIQBCtQshAULInZQBpykAACECIAEgAhAKIQFCBCECIAEgAhALIQEgACABEAghAELQnZQBpyAANwAAQtCdlAGnKQAAIQBCBSEBIAAgARAKIQBCAiEBIAAgARAHIQBCmQEhASAAIAEQCyEAQtidlAGnIAA3AABCuJ2UAacpAAAhAELkACEBIAAgARAKIQBCyJ2UAacpAAAhASAAIAEQByEAQsAlIQEgACABEAghAELYnZQBpykAACEBQgohAiABIAIQCyEBIAAgARAHIQBC4J2UAacgADcAAELgnZQBpykAACEAQgAhASAAIAFVrSEAQuCdlAGnKQAAIQFCkM4AIQIgASACU60hASAAIAGDIQAgABAXQuCdlAGnKQAAIQBCBCEBIAAgARBuQi0hACAAEGtC2J2UAacpAAAhAEIDIQEgACABEAchAEIMIQFC2J2UAacpAAAhAkIKIQMgAiADEAshAiABIAIQCiEBIAAgARAIIQBCAiEBIAAgARBuQi0hACAAEGtC0J2UAacpAAAhAEKZASEBQtidlAGnKQAAIQIgASACEAohAUICIQIgASACEAchAUIFIQIgASACEAshASAAIAEQCCEAQgEhASAAIAEQByEAQgIhASAAIAEQbgvUAgEBfkLonZQBpyAANwAAEH1C6J2UAacpAAAhAEKAowUhASAAIAEQCyEAIAAQkwFC1AAhACAAEGtC6J2UAacpAAAhAEKQHCEBIAAgARALIQBCGCEBIAAgARAMIQBCAiEBIAAgARBuQjohACAAEGtC6J2UAacpAAAhAEI8IQEgACABEAshAEI8IQEgACABEAwhAEICIQEgACABEG5COiEAIAAQa0LonZQBpykAACEAQjwhASAAIAEQDCEAQgIhASAAIAEQbkKInZQBpykAACEAQgAhASAAIAFTrSEAIABQRQRAQi0hAAVCKyEACyAAEGtCiJ2UAacpAAAhACAAEE0hAEKQHCEBIAAgARALIQBCAiEBIAAgARBuQjohACAAEGtCiJ2UAacpAAAhACAAEE0hAEI8IQEgACABEAshAEI8IQEgACABEAwhAEICIQEgACABEG4QfgtAAQF+QgAhAELwnZQBpyAANwAAQgAhAEL4nZQBpyAANwAAQgEhAEKAnpQBpyAANwAAQgAhAEKInpQBpyAANwAAC5wCAQN+QgQhACAAEEohAEKAnpQBpykAACEBIAAgARAPIQBCkJ6UAacgADcAAEIEIQAgABBKIQBCkJ6UAacpAAAhASAAIAEQCyEAQpielAGnIAA3AABCgJ6UAacpAAAhAEKQnpQBpykAACEBIAAgARALIQBCoJ6UAacgADcAAEKAnpQBpykAACEAQpielAGnKQAAIQEgACABEAohAEKYmZQBpyAANwAAQvCdlAGnKQAAIQBCmJmUAacpAAAhASAAIAEQCiEAQvidlAGnKQAAIQFCmJ6UAacpAAAhAiABIAIQCiEBIAAgARAHIQBCAyEBIAEQSiEBQqCelAGnKQAAIQIgASACEAohASAAIAEQCCEAQpCZlAGnIAA3AAAQZwt9AQR+QpCZlAGnKQAAIQBCmJmUAacpAAAhASAAIAEQCyEAQoielAGnKQAAIQEgACABEAohAEKQmZQBpykAACEBQpiZlAGnKQAAIQIgASACEAwhAUKInpQBpykAACECQpiZlAGnKQAAIQMgASACIAMQEyEBIAAgARAHIQAgAAtwAQR+EJcBIQBCkJmUAacpAAAhAUKYmZQBpykAACECIAEgAhAMIQFCiJ6UAacpAAAhAkKYmZQBpykAACEDIAEgAiADEBQhAUIAIQIgASACUq0hASAAIAEQByEAQpCdlAGnKQAAIQEgACABEAchACAAC6sEAQN+Qpq/kgEhACAAEFwhAEKonpQBpyAANwAAQqielAGnKQAAIQAgAFBFBEBCi7+SASEAIAAQXCEAIAAQF0IFIQAgABBIIQAgAFCtIQAgABAXQqielAGnKQAAIQAgABBpIQBCsJ6UAacgADcAAEKwnpQBpykAACEAQgAhASAAIAFZrSEAQrCelAGnKQAAIQFCEiECIAEgAletIQEgACABgyEAIAAQF0ICIQBCuJ6UAacgADcAAAJAA0AQRkKwnpQBpykAACEAIABQDQFCuJ6UAacpAAAhAEIKIQEgACABEAohAEK4npQBpyAANwAAQrCelAGnKQAAIQBCASEBIAAgARAIIQBCsJ6UAacgADcAAAwACwtCACEAIAAQSiEAQgEhASAAIAEQCCEAQsCelAGnIAA3AABCwJ6UAacpAAAhAEIDIQEgACABgyEAQsCelAGnKQAAIQFCDCECIAEgAhALIQFCASECIAEgAoMhAUIDIQIgASACEAohASAAIAGFIQBCyJ6UAacgADcAAELInpQBpykAACEAIABQrSEAIABQRQRAQuQAIQAFQsielAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBC1QAhAAVCyJ6UAacpAAAhAEICIQEgACABUa0hACAAUEUEQELTACEABULWACEACwsLQtCelAGnIAA3AABC0J6UAacpAAAhAEKInpQBpykAACEBIAAgARAKIQBC2J6UAacgADcAAAsLCwAQfSAAEJMBEH4LvgcBBn5CkJ2UAacpAAAhAEIEIQEgARBIIQFCBSECIAEgAlGtIQFCgJ2UAacpAAAhAiABIAIQCiEBIAAgARAIIQBC4J6UAacgADcAAELgnpQBpykAACEAEJcBIQEgACABEAchAELonpQBpyAANwAAQuielAGnKQAAIQBCgKMFIQEgACABEAshAELwnpQBpyAANwAAQqielAGnKQAAIQAgAFBFBEBCkJmUAacpAAAhAEKYmZQBpykAACEBIAAgARAMIQBCiJ6UAacpAAAhAUKYmZQBpykAACECIAAgASACEBQhAEL4npQBpyAANwAAQuCelAGnKQAAIQBC8J2UAacpAAAhAUKInpQBpykAACECIAEgAhAKIQEgACABEAchAEL4nZQBpykAACEBQoielAGnKQAAIQJCgJ6UAacpAAAhAyABIAIgAxATIQEgACABEAchAEKAn5QBpyAANwAAQuielAGnKQAAIQBC2J6UAacpAAAhAUK4npQBpykAACECIAEgAhALIQEgACABEAghAEL4npQBpykAACEBQpiZlAGnKQAAIQJC2J6UAacpAAAhA0K4npQBpykAACEEIAMgBBAMIQNCuJ6UAacpAAAhBCABIAIgAyAEEBEhASAAIAEQCCEAQoCflAGnKQAAIQFC2J6UAacpAAAhAiABIAIQCCEBIAAgARBMIQBCgKMFIQEgACABEAshAEKIn5QBpyAANwAAQuielAGnKQAAIQBC2J6UAacpAAAhAUK4npQBpykAACECIAEgAhALIQEgACABEAchAEL4npQBpykAACEBQpiZlAGnKQAAIQJCuJ6UAacpAAAhA0LYnpQBpykAACEEQrielAGnKQAAIQUgBCAFEAwhBCADIAQQCCEDQrielAGnKQAAIQQgASACIAMgBBARIQEgAVCtIQEgACABEAchAEKAn5QBpykAACEBIAAgARBLIQBCgKMFIQEgACABEAshAEKQn5QBpyAANwAAEHZCqr+SASEAIAAQcULwnpQBpykAACEAIAAQmgFCsr+SASEAIAAQcUKIn5QBpykAACEAIAAQmgFCu7+SASEAIAAQcUKQn5QBpykAACEAIAAQmgFCwr+SASEAIAAQcUKIn5QBpykAACEAQpCflAGnKQAAIQEgACABUa0hACAAUEUEQEKIn5QBpykAACEAIAAQmgEFEIIBC0LHv5IBIQBCiJ+UAacpAAAhAUKQn5QBpykAACECIAEgAlKtIQEgACABEIUBEHgFQvCelAGnKQAAIQAgABCaAQsLNAAgABBKIQBC8J2UAacgADcAAEIAIQBC+J2UAacgADcAAEIBIQBCgJ6UAacgADcAABCWAQuPAQEBfkKYn5QBpyAANwAAQg8hACAAEEohAELwnZQBpyAANwAAQpiflAGnKQAAIQAgABBKIQBC+J2UAacgADcAAEKYn5QBpykAACEAQhghASAAIAEQCCEAQgUhASAAIAEQCyEAQgUhASAAIAEQCiEAQhwhASAAIAEQByEAIAAQSiEAQoCelAGnIAA3AAAQlgELWwEBfkLRv5IBIQAgABB6QuG/kgEhACAAEHtCDyEAIAAQnAEQmwFCECEAIAAQnAEQmwEQeULnv5IBIQAgABB7QhohACAAEJ0BEJsBQhshACAAEJ0BEJsBEHkQeAsyAQF+QpjakKK1v8iEwAAhASAAvyABv6K9IQBCtAEhASABub0hASAAvyABv6O9IQAgAAsyAQF+QrQBIQEgAbm9IQEgAL8gAb+ivSEAQpjakKK1v8iEwAAhASAAvyABv6O9IQAgAAs2AQF+QoCU69wDIQEgAbm9IQEgAL8gAb+ivSEAIAC/nrAhAEKAoLCNvQohASAAIAEQDCEAIAALOgEBfkKAlOvcAyEBQqCflAGnIAE3AAAgALm9IQBCoJ+UAacpAAAhASABub0hASAAvyABv6O9IQAgAAuBBgECfkIAIQBCqJ+UAacgADcAAEIAIQBCsJ+UAacgADcAAEIAIQBCuJ+UAacgADcAAEIAIQBCwJ+UAacgADcAAEIAIQBCyJ+UAacgADcAAEIAIQBC0J+UAacgADcAAEIAIQBC2J+UAacgADcAAEIAIQBC4J+UAacgADcAAEIAIQBC6J+UAacgADcAAEIAIQBC8J+UAacgADcAAEIAIQBC+J+UAacgADcAAEKA1ocCIQBCFCEBIAAgARBFQvj9xBshAEIVIQEgACABEEVCgJiMASEAQhYhASAAIAEQRUKk5cYIIQBCFyEBIAAgARBFQrydFiEAQhghASAAIAEQRUKozqwDIQBCGSEBIAAgARBFQoj5CCEAQhohASAAIAEQRUKulg4hAEIbIQEgACABEEVCgwMhAEIeIQEgACABEEVCi+YdIQBCHyEBIAAgARBFQswBIQBCICEBIAAgARBFQvACIQBCISEBIAAgARBFQoQHIQBCIiEBIAAgARBFQpcEIQBCIyEBIAAgARBFQichAEIkIQEgACABEEVCKiEAQighASAAIAEQRULgACEAQikhASAAIAEQRULhASEAQiohASAAIAEQRULaACEAQishASAAIAEQRULjACEAQiwhASAAIAEQRUIkIQBCLSEBIAAgARBFQpMBIQBCLiEBIAAgARBFQikhAEIyIQEgACABEEVC3wAhAEIzIQEgACABEEVC2AEhAEI0IQEgACABEEVC1AAhAEI1IQEgACABEEVC4AAhAEI2IQEgACABEEVCISEAQjchASAAIAEQRUKQASEAQjghASAAIAEQRULrASEAQj4hASAAIAEQRUKFASEAQj8hASAAIAEQRULGACEAQsAAIQEgACABEEVChgIhAELBACEBIAAgARBFQichAELCACEBIAAgARBFQugBIQBCyAAhASAAIAEQRUKEASEAQskAIQEgACABEEVCyAAhAELKACEBIAAgARBFQoQCIQBCywAhASAAIAEQRUIoIQBCzAAhASAAIAEQRQuFAQECfkKAoJQBpyAANwAAQqiflAGnKQAAIQBCgPj8wO79tQIhASAAIAEQDCEAQoCglAGnKQAAIQFCgPj8wO79tQIhAiAAIAEgAhAUIQAgALm9IQBC6AIhASABub0hASAAvyABv6K9IQBCgPj8wO79tQIhASABub0hASAAvyABv6O9IQAgAAu+AgEEfkKwn5QBpykAACEAQh4hASAAIAEQByEAIAAQRCEAQoCglAGnIAA3AABCsJ+UAacpAAAhAEIBIQEgACABUa0hACAAUEUEQEKAoJQBpykAACEAIAAQpAEhAELaACEBIAG5vSEBIAC/IAG/oL0hAAVCgKCUAacpAAAhAELAuNGkByEBIAAgARAKIQBCgPD3ixAhASAAIAEQDCEAIAC5vSEAQoDw94sQIQEgAbm9IQEgAL8gAb+jvSEAQqiflAGnKQAAIQFCgMCJ0Kun3/USIQIgASACEAwhAUKAoJQBpykAACECQoDAidCrp9/1EiEDIAEgAiADEBQhASABub0hAUKAwInQq6ff9RIhAiACub0hAiABvyACv6O9IQEgAL8gAb+gvSEAQugCIQEgAbm9IQEgAL8gAb+ivSEACyAAC+0CAQN+QoiglAGnIAA3AABC8J+UAacpAAAhAEKIoJQBpykAACEBIAC/IAG/ob0hACAAEJ8BIQAgAL8QAL0hAEKQoJQBpyAANwAAQrCflAGnKQAAIQBCKCEBIAAgARAHIQAgABBEIQBCmKCUAacgADcAAEKwn5QBpykAACEAQjIhASAAIAEQByEAIAAQRCEAQpiglAGnKQAAIQEgACABEAghACAAub0hAEKQoJQBpykAACEBIAG/mb0hASAAvyABv6K9IQBCmKCUAacpAAAhASABub0hASAAvyABv6C9IQBCuAghASABub0hASAAvyABv6O9IQBCkKCUAacpAAAhASAAvyABv6K9IQBCoKCUAacgADcAAEKgoJQBpykAACEAQgEhASABub0hAUKgoJQBpykAACECQqCglAGnKQAAIQMgAr8gA7+ivSECIAG/IAK/ob0hASABv5+9IQEgAL8gAb8QAr0hACAAEKABIQAgAAuFAwEDfkKooJQBpyAANwAAQviflAGnKQAAIQBCqKCUAacpAAAhASAAvyABv6G9IQAgABCfASEAQrCglAGnIAA3AABCsKCUAacpAAAhACAAvxAAvSEAQpCglAGnIAA3AABCsJ+UAacpAAAhAEI8IQEgACABEAchACAAEEQhAEKYoJQBpyAANwAAQrCflAGnKQAAIQBCxgAhASAAIAEQByEAIAAQRCEAQpiglAGnKQAAIQEgACABEAghACAAub0hAEKQoJQBpykAACEBIAG/mb0hASAAvyABv6K9IQBCmKCUAacpAAAhASABub0hASAAvyABv6C9IQBC6AIhASABub0hASAAvyABv6O9IQBCuKCUAacgADcAAEK4oJQBpykAACEAQpCglAGnKQAAIQEgAL8gAb+ivSEAQgEhASABub0hAUK4oJQBpykAACECQrCglAGnKQAAIQMgA78QAb0hAyACvyADv6K9IQIgAb8gAr+gvSEBIAC/IAG/EAK9IQAgABCgASEAIAAL/AcBAn5CgNaGtL0BIQEgACABEAghAEIKIQEgACABEAohAELwjAshASAAIAEQByEAQqiflAGnIAA3AABCACEAQrCflAGnIAA3AABCgNaHAiEAIAAQpAEhAELAoJQBpyAANwAAAkADQBBGQrCflAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAUKwn5QBpykAACEAQhQhASAAIAEQByEAIAAQRCEAIAAQpAEhAELon5QBpyAANwAAQsCglAGnKQAAIQBC+J+UAacgADcAAEKwn5QBpykAACEAQgMhASAAIAFRrSEAQrCflAGnKQAAIQFCBSECIAEgAlGtIQEgACABhCEAIABQRQRAQuiflAGnKQAAIQBC+J+UAacgADcAAELAoJQBpykAACEAQuiflAGnIAA3AAALEKUBIQBC8J+UAacgADcAAEKwn5QBpykAACEAQgIhASAAIAFTrSEAIABQRQRAQuiflAGnKQAAIQBC6J+UAacpAAAhASABEKYBIQEgAL8gAb+gvSEABULon5QBpykAACEAQuiflAGnKQAAIQEgARCnASEBQgIhAiACub0hAiABvyACv6O9IQEgAL8gAb+gvSEAQsiglAGnIAA3AABCyKCUAacpAAAhAELIoJQBpykAACEBIAEQpgEhAUICIQIgArm9IQIgAb8gAr+jvSEBIAC/IAG/oL0hAELQoJQBpyAANwAAQuiflAGnKQAAIQBC0KCUAacpAAAhASABEKYBIQEgAL8gAb+gvSEAQtiglAGnIAA3AABC2KCUAacpAAAhAELYoJQBpykAACEBIAEQpwEhASAAvyABv6C9IQALQuCglAGnIAA3AABCsJ+UAacpAAAhAEIBIQEgACABUa0hAELAn5QBpykAACEBQrQBIQIgASACUa0hASAAIAGDIQAgAFBFBEBC4KCUAacpAAAhAEKAwMrzhKMCIQEgAbm9IQEgAL8gAb+ivSEAIAC/nrAhAEKAgMSJ5cWyBiEBIAAgARAMIQBC6KCUAacgADcAAAtC4KCUAacpAAAhACAAEKEBIQBCwJ+UAacpAAAhAUKwn5QBpykAACECIAEgAhAHIQEgACABEElCsJ+UAacpAAAhAEIBIQEgACABEAchAEKwn5QBpyAANwAADAALC0K0ASEAIAC5vSEAQq6WDiEBIAEQpAEhASAAvyABv6G9IQAgABChASEAQsCflAGnKQAAIQFCByECIAEgAhAHIQEgACABEElCwJ+UAacpAAAhAEIHIQEgACABEAchACAAEEghAEKAkNjGngUhASAAIAEQByEAQoCgsI29CiEBIAAgARAMIQBCwJ+UAacpAAAhAUIIIQIgASACEAchASAAIAEQSQv7DAEDfkLtv5IBIQAgABBcIQAgABBoQpCZlAGnKQAAIQAgABBNIQBCmJmUAacpAAAhAUK0ASECIAEgAhAKIQEgACABV60hACAAEBdCkJmUAacpAAAhACAAub0hAEKYmZQBpykAACEBIAG5vSEBIAC/IAG/o70hAELIn5QBpyAANwAAQve/kgEhACAAEFwhACAAEGhCkJmUAacpAAAhACAAEE0hAEKYmZQBpykAACEBQtoAIQIgASACEAohASAAIAFTrSEAIAAQF0KQmZQBpykAACEAIAC5vSEAQpiZlAGnKQAAIQEgAbm9IQEgAL8gAb+jvSEAQtCflAGnIAA3AABCgMCSASEAIAAQXCEAIABQRQRAQoDAkgEhACAAEFwhACAAEGhCkJmUAacpAAAhACAAEE0hAEKYmZQBpykAACEBQugCIQIgASACEAohASAAIAFXrSEAIAAQF0KQmZQBpykAACEAIAC5vSEAQpiZlAGnKQAAIQEgAbm9IQEgAL8gAb+jvSEAQtiflAGnIAA3AAAFQuiclAGnKQAAIQBCiA4hASAAIAFZrSEAQuiclAGnKQAAIQFCmBEhAiABIAJXrSEBIAAgAYMhACAAEBdCmJ2UAacpAAAhAELA/MeIlQYhASAAIAEQCCEAIAC5vSEAQoCn5OALIQEgAbm9IQEgAL8gAb+jvSEAQvCglAGnIAA3AABCACEAIAC5vSEAQv8CIQEgAbm9IQFCgMivoCUhAiACub0hAiABvyACv6O9IQEgAL8gAb+hvSEAQvCglAGnKQAAIQEgAL8gAb+ivSEAQrG6ASEBIAG5vSEBQoCU69wDIQIgArm9IQIgAb8gAr+jvSEBIAC/IAG/ob0hAELwoJQBpykAACEBIAC/IAG/or0hAEKcPiEBIAG5vSEBQoDC1y8hAiACub0hAiABvyACv6O9IQEgAL8gAb+gvSEAQvCglAGnKQAAIQEgAL8gAb+ivSEAQozaogUhASABub0hAUKAreIEIQIgArm9IQIgAb8gAr+jvSEBIAC/IAG/oL0hAELwoJQBpykAACEBIAC/IAG/or0hAEKjrvXdEiEBIAG5vSEBQsCEPSECIAK5vSECIAG/IAK/o70hASAAvyABv6C9IQBC8KCUAacpAAAhASAAvyABv6K9IQBCkBwhASABub0hASAAvyABv6O9IQBCmMaJ+amfNiEBIAG5vSEBQoDAyvOEowIhAiACub0hAiABvyACv6O9IQEgAL8gAb+gvSEAQtiflAGnIAA3AAALQpidlAGnKQAAIQBCwPzHiJUGIQEgACABEAghACAAub0hAEKAowUhASABub0hASAAvyABv6O9IQBCl7LX4LO8BSEBIAG5vSEBQoCglKWNHSECIAK5vSECIAG/IAK/o70hASAAvyABv6K9IQBCn5n1CCEBIAG5vSEBQsCEPSECIAK5vSECIAG/IAK/o70hASAAvyABv6C9IQBCDyEBIAG5vSEBIAC/IAG/or0hAELIn5QBpykAACEBIAC/IAG/oL0hAEL4oJQBpyAANwAAQviglAGnKQAAIQBC6AIhASABub0hASAAvyABv6O9IQAgAL+esCEAQugCIQEgACABEAohACAAub0hAEKAoZQBpyAANwAAQviglAGnKQAAIQBCgKGUAacpAAAhASAAvyABv6G9IQAgABCfASEAQoihlAGnIAA3AABCqBIhACAAub0hAELkACEBIAG5vSEBIAC/IAG/o70hACAAEJ8BIQBCkKGUAacgADcAAELQn5QBpykAACEAIAAQnwEhAEKYoZQBpyAANwAAQoihlAGnKQAAIQAgAL8QAL0hAEKQoZQBpykAACEBIAG/EAG9IQEgAL8gAb+ivSEAQpihlAGnKQAAIQEgAb8QAL0hAUKYoZQBpykAACECIAK/EAG9IQIgAb8gAr+jvSEBQpChlAGnKQAAIQIgAr8QAL0hAiABvyACv6K9IQEgAL8gAb+gvSEAQqChlAGnIAA3AABCiKGUAacpAAAhACAAvxABvSEAQgAhASABub0hAUKgoZQBpykAACECIAG/IAK/ob0hASAAvyABvxACvSEAIAAQoAEhAELYn5QBpykAACEBIAC/IAG/ob0hACAAEKEBIQBCqKGUAacgADcAAEKooZQBpykAACEAQoDYjuHvACEBIAAgARALIQBCASEBIAAgARAHIQBCCiEBIAAgARBJC1cBAX5Ch8CSASEBQrChlAGnIAE3AABCsKGUAacpAAAhAUK4oZQBpyABNwAAQsChlAGnIAA3AABCuKGUAacpAAAhAELAoZQBpykAACEBIAAgARBOIQAgAAvIAgEBfkLIoZQBpyAANwAAQsihlAGnKQAAIQBCACEBIAAgAVGtIQAgAFBFBEBC4MCSASEABULIoZQBpykAACEAQgEhASAAIAFRrSEAIABQRQRAQuTAkgEhAAVCyKGUAacpAAAhAEICIQEgACABUa0hACAAUEUEQELpwJIBIQAFQsihlAGnKQAAIQBCAyEBIAAgAVGtIQAgAFBFBEBC7sCSASEABULIoZQBpykAACEAQgQhASAAIAFRrSEAIABQRQRAQvbAkgEhAAVCyKGUAacpAAAhAEIFIQEgACABUa0hACAAUEUEQEL+wJIBIQAFQsihlAGnKQAAIQBCBiEBIAAgAVGtIQAgAFBFBEBChMGSASEABULIoZQBpykAACEAQgchASAAIAFRrSEAIABQRQRAQovBkgEhAAVCkMGSASEACwsLCwsLCwsgAAsrAQF+QtChlAGnIAA3AABClcGSASEAQtChlAGnKQAAIQEgACABEE4hACAACysBAX5C0KGUAacgADcAAEK+wZIBIQBC0KGUAacpAAAhASAAIAEQTiEAIAALKwEBfkLQoZQBpyAANwAAQvXBkgEhAELQoZQBpykAACEBIAAgARBOIQAgAAsrAQF+QtChlAGnIAA3AABCm8KSASEAQtChlAGnKQAAIQEgACABEE4hACAAC0QBAX5CAyEBIAAgARAKIQBC0KGUAacgADcAAELqhdaimwEhAELQoZQBpykAACEBIAAgARAOIQBCByEBIAAgAYMhACAACxkBAX5CxAAhASAAIAEQByEAIAAQSiEAIAALGAEBfkIsIQEgACABEAchACAAEEohACAACxgBAX5COCEBIAAgARAHIQAgABBKIQAgAAsZAQF+QrQBIQEgACABEAchACAAEEghACAACxkBAX5CvgEhASAAIAEQByEAIAAQSCEAIAALKAEBfkLYoZQBpyAANwAAQgEhAELYoZQBpykAACEBIAAgARANIQAgAAskACAAIAEQCCEAQgwhASAAIAEQDCEAQgEhASAAIAEQByEAIAALGQEBfkLIASEBIAAgARAHIQAgABBIIQAgAAuFCwEDfkK1wpIBIQAgABBcIQBC4KGUAacgADcAAEK8wpIBIQAgABBcIQBC6KGUAacgADcAAELgoZQBpykAACEAIABQrSEAIABQRQRAQuihlAGnKQAAIQBC4KGUAacgADcAAAVC6KGUAacpAAAhACAAUK0hACAAEBcLQuChlAGnKQAAIQAgAFCtIQAgAFBFBEBCyMKSASEAQuChlAGnIAA3AAALQuChlAGnKQAAIQBCyMKSASEBIAAgARAcIQAgAFBFBEBCACEABULgoZQBpykAACEAQs/CkgEhASAAIAEQHCEAIABQRQRAQgEhAAVC4KGUAacpAAAhAELWwpIBIQEgACABEBwhACAAUEUEQEICIQAFQuChlAGnKQAAIQBC3MKSASEBIAAgARAcIQAgAFBFBEBCAyEABULgoZQBpykAACEAQuHCkgEhASAAIAEQHCEAIABQRQRAQgQhAAVC4KGUAacpAAAhAELowpIBIQEgACABEBwhACAAEBdCBSEACwsLCwtCBCEBIAAgARBJQgQhACAAEEghAEIFIQEgACABUa0hAELwoZQBpyAANwAAQvChlAGnKQAAIQAgAFBFBEBCgLjqDiEABULYioYPIQALQoielAGnIAA3AABCiJmUAacpAAAhAEICIQEgACABgyEAIABQRQRAQgEhAELxwpIBIQEgACABEFshAEL4oZQBpyAANwAAQvihlAGnKQAAIQAgABAXQvihlAGnKQAAIQBC+MKSASEBIAAgARAcIQAgAFBFBEBCASEABUL4oZQBpykAACEAQv/CkgEhASAAIAEQHCEAIAAQF0ICIQALQgUhASAAIAEQSUIBIQBChsOSASEBIAAgARBbIQAgABBoQpCZlAGnKQAAIQBCgKKUAacgADcAAEKYmZQBpykAACEAQoiilAGnIAA3AABCASEAQo7DkgEhASAAIAEQWyEAIAAQaEKIopQBpykAACEAQpiZlAGnKQAAIQEgACABEA8hAEKQopQBpyAANwAAQoCilAGnKQAAIQBCmJmUAacpAAAhAUKQopQBpykAACECIAEgAhALIQEgACABEAohAEIGIQEgACABEElCkJmUAacpAAAhAEKIopQBpykAACEBQpCilAGnKQAAIQIgASACEAshASAAIAEQCiEAQgchASAAIAEQSUKIopQBpykAACEAQpiZlAGnKQAAIQFCkKKUAacpAAAhAiABIAIQCyEBIAAgARAKIQBCCCEBIAAgARBJC0IEIQBCCSEBIAAgARBJQou/kgEhACAAEFwhAEIAIQEgACABUq0hAEKYopQBpyAANwAAQpG/kgEhACAAEFwhAEIAIQEgACABUq0hAEKgopQBpyAANwAAQgAhAEKonZQBpyAANwAAQpiilAGnKQAAIQAgAFBFBEAQkAELQqCilAGnKQAAIQAgAFBFBEBCiJmUAacpAAAhAEIEIQEgACABgyEAIABQrSEAIAAQF0KYopQBpykAACEAIAAQFxCSAUKGw5IBIQAgABBcIQAgAFCtIQAgABAXQqCdlAGnKQAAIQBCkJ2UAacpAAAhASAAIAEQCCEAQpCZlAGnIAA3AABCiJ6UAacpAAAhAEKYmZQBpyAANwAAEGcFQobDkgEhACAAEFwhACAAUEUEQEKGw5IBIQAgABBcIQAgABBoBUIAIQBCkJmUAacgADcAAEIBIQBCmJmUAacgADcAAAtCkJmUAacpAAAhAEIAIQEgACABWa0hACAAEBcLQpCZlAGnKQAAIQBCAiEBIAAgARBJQpiZlAGnKQAAIQBCAyEBIAAgARBJQoiZlAGnKQAAIQBCBCEBIAAgAYMhAEIAIQEgACABUq0hAEKoopQBpyAANwAAQgAhAEKwopQBpyAANwAAC70CAQJ+QriilAGnIAA3AABCkJmUAacpAAAhAEKYmZQBpykAACEBQugCIQIgASACEAohASAAIAEQDCEAQpCZlAGnIAA3AABCkJmUAacpAAAhAEKAlOvcAyEBQpiZlAGnKQAAIQIgACABIAIQEyEAQriilAGnKQAAIQFCtAEhAiABIAIQByEBIAAgARBJQriilAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBCACEABUK4opQBpykAACEAIABQrSEAIABQRQRAQgshAAVCuKKUAacpAAAhAEICIQEgACABEAohAEIJIQEgACABEAchAAsLQsCilAGnIAA3AABCkJmUAacpAAAhAELAopQBpykAACEBIAAgARBJQpiZlAGnKQAAIQBCwKKUAacpAAAhAUIBIQIgASACEAchASAAIAEQSQvrCQEDfkKoopQBpykAACEAIABQRQRAQpTDkgEhACAAEFwhACAAEGkhAELIopQBpyAANwAAQsiilAGnKQAAIQBCACEBIAAgAVmtIQBCyKKUAacpAAAhAUIMIQIgASACU60hASAAIAGDIQAgABAXQsiilAGnKQAAIQBCASEBIAAgARAHIQBCCiEBIAAgARBJQgAhAEKwopQBpyAANwAAAkADQBBGQrCilAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAUICIQBCsKKUAacpAAAhASABEKsBIQEgACABEFshACAAEGhCsKKUAacpAAAhACAAELoBQrCilAGnKQAAIQAgABC0ASEAQrCilAGnKQAAIQFCvgEhAiABIAIQByEBIAAgARBJQrCilAGnKQAAIQBCASEBIAAgARAHIQBCsKKUAacgADcAAAwACwtCmsOSASEAIAAQXCEAIABQRQRAQprDkgEhACAAEFwhACAAEGhCkJmUAacpAAAhAEKYmZQBpykAACEBQugCIQIgASACEAohASAAIAEQDCEAQgAhASABEEghASAAIAFRrSEAQpiZlAGnKQAAIQFCASECIAIQSCECIAEgAlGtIQEgACABgyEAIAAQFwsFQprDkgEhACAAEFwhACAAUEUEQEKgopQBpykAACEAIABQrSEAIAAQF0Kaw5IBIQAgABBcIQAgABBoQgEhACAAELoBBUKgopQBpykAACEAIAAQFxCpAUKfw5IBIQAgABBcIQAgAFBFBEBCn8OSASEAIAAQXCEAIAAQaSEAQriflAGnIAA3AABCuJ+UAacpAAAhAEKXBCEBIAAgAVGtIQBCuJ+UAacpAAAhAUL7BCECIAEgAlGtIQEgACABhCEAIAAQF0K4n5QBpykAACEAQiMhASAAIAEQRQtCtAEhAELAn5QBpyAANwAAQpidlAGnKQAAIQAgABCoAUK+ASEAQsCflAGnIAA3AABCoJ2UAacpAAAhAEKInZQBpykAACEBIAAgARAIIQAgABCoAUIAIQBCsKKUAacgADcAAAJAA0AQRkKwopQBpykAACEAQgkhASAAIAFTrSEAIABQDQFCsKKUAacpAAAhAEIBIQEgACABUa0hACAAUEUEQELooJQBpykAACEAQpCZlAGnIAA3AABCgMDK84SjAiEAQpiZlAGnIAA3AAAFQrCilAGnKQAAIQAgABC0ASEAQpCZlAGnIAA3AABCgJTr3AMhAEKYmZQBpyAANwAACxBnQrCilAGnKQAAIQAgABC6AUKwopQBpykAACEAQgEhASAAIAEQByEAQrCilAGnIAA3AAAMAAsLCwsQQxCZAUIKIQAgABBIIQAgAFBFBEBCCiEAIAAQSCEAQgEhASAAIAEQCCEAQsgBIQEgACABEElCASEAIAAQsQEhAELJASEBIAAgARBJQgAhACAAELEBIQBCygEhASAAIAEQSUIAIQAgABC4ASEAQgEhASABELgBIQEgACABUa0hAEIAIQEgARC4ASEBQgIhAiACELgBIQIgASACUa0hASAAIAGEIQBCASEBIAEQuAEhAUICIQIgAhC4ASECIAEgAlGtIQEgACABhCEAQtCilAGnIAA3AABCACEAIAAQuAEhAEKonZQBpykAACEBIAAgARAHIQBCDCEBIAAgARAMIQBC2KKUAacgADcAAAsLDQAgABCqASEAIAAQfws5AELgopQBpyAANwAAQuCilAGnKQAAIQAgAFBFBEBC4KKUAacpAAAhACAAEK0BIQAgABB/BRCCAQsL9QEBAn5Cp8OSASEAIAAQe0IFIQAgABBKIQAgABC8AUIGIQAgABBKIQAgABC8ARB5QrXDkgEhACAAEHtCCCEAIAAQSiEAIAAQvAFCCSEAIAAQSiEAIAAQvAEQeULEw5IBIQBC8KGUAacpAAAhASABUEUEQELRw5IBIQEFQtfDkgEhAQsgACABEIMBQt7DkgEhAELwoZQBpykAACEBIAFQRQRAQgUhAQVCCCEBCyABEEohASABEKoBIQEgACABEIMBQuPDkgEhAELwoZQBpykAACEBIAFQRQRAQgYhAQVCCSEBCyABEEohASABEKoBIQEgACABEIMBCxMBAX5CACEAQuiilAGnIAA3AAAL3gIBAn5C6KKUAacpAAAhAELTACEBIAAgAVGtIQAgAFBFBEBC6MOSASEAIAAQfwVC6KKUAacpAAAhAELCACEBIAAgAVGtIQAgAFBFBEBCpsSSASEAIAAQfwVC6KKUAacpAAAhAEI0IQEgACABUa0hACAAUEUEQELIxJIBIQAgABB/BULoopQBpykAACEAQrcBIQEgACABUa0hACAAUEUEQELkxJIBIQAgABB/BULoopQBpykAACEAQokBIQEgACABUa0hACAAUEUEQELkxJIBIQAgABB/BULoopQBpykAACEAQoABIQEgACABUa0hACAAUEUEQELzxJIBIQAgABB/BULoopQBpykAACEAQocBIQEgACABUa0hACAAUEUEQEKNxZIBIQAgABB/BULoopQBpykAACEAQsMAIQEgACABUa0hACAAUEUEQEKqxZIBIQAgABB/BRCCAQsLCwsLCwsLC48IAQN+QrjFkgEhACAAEHpCESEAIAAQSiEAQvCilAGnIAA3AABCDiEAIAAQSiEAQviilAGnIAA3AABCwMWSASEAIAAQcULwopQBpykAACEAQgwhASAAIAFRrSEAIABQRQRAEIIBBRB3QvCilAGnKQAAIQBCASEBIAAgARAHIQAgABCAAUL4opQBpykAACEAQgEhASAAIAEQByEAIAAQgAEQeQtC8KKUAacpAAAhAEIDIQEgACABUa0hAEL4opQBpykAACEBQgQhAiABIAJRrSEBIAAgAYMhAEKAo5QBpyAANwAAQvCilAGnKQAAIQBCBCEBIAAgAVGtIQBC+KKUAacpAAAhAUIDIQIgASACUa0hASAAIAGDIQBCiKOUAacgADcAAELFxZIBIQBCgKOUAacpAAAhAUKIo5QBpykAACECIAEgAoQhASAAIAEQhQFC2MWSASEAIAAQcUICIQAgABBKIQBC8KKUAacpAAAhAUIEIQIgASACUa0hASAAIAGDIQBC+KKUAacpAAAhAUICIQIgASACUa0hASAAIAGDIQAgAFBFBEBC5MWSASEAIAAQfwUQggELQovGkgEhACAAEHFCgKOUAacpAAAhACAAUEUEQEKYxpIBIQAgABB/BRCCAQtCqMaSASEAIAAQcUKAo5QBpykAACEAIABQRQRAQrrGkgEhACAAEH8FEIIBC0LOxpIBIQAgABBxQhIhACAAEEohAEKQo5QBpyAANwAAQpCjlAGnKQAAIQBCAiEBIAAgAVmtIQBCkKOUAacpAAAhAUIEIQIgASACV60hASAAIAGDIQAgAFBFBEAQd0KQo5QBpykAACEAQgIhASAAIAEQCCEAQgIhASABEEohASABUK0hAUIDIQIgASACEAohASAAIAEQByEAQpijlAGnIAA3AABC18aSASEAQpijlAGnKQAAIQEgACABEE4hACAAEH9CjceSASEAQpijlAGnKQAAIQEgACABEE4hACAAEH8QeQUQggELQvCilAGnKQAAIQBCECEBIAAgARAKIQBC+KKUAacpAAAhASAAIAEQByEAQuiilAGnIAA3AABC4ciSASEAIAAQcULoopQBpykAACEAQrcBIQEgACABUa0hACAAUEUEQELuyJIBIQAgABB/BULoopQBpykAACEAQtMAIQEgACABUa0hACAAUEUEQEL0yJIBIQAgABB/BULoopQBpykAACEAQsIAIQEgACABUa0hACAAUEUEQEKByZIBIQAgABB/BUKIo5QBpykAACEAIABQRQRAQpjGkgEhACAAEH8FQuiilAGnKQAAIQBCgAEhASAAIAFRrSEAIABQRQRAQo/JkgEhACAAEH8FEIIBCwsLCwtCn8mSASEAIAAQcRDAARB4C9kHAQZ+Qq/JkgEhAEIAIQEgARBKIQEgACABEIQBQrrJkgEhAEIBIQEgARBKIQEgACABEIQBQsbJkgEhAEICIQEgARBKIQEgACABEIUBQszJkgEhACAAEHFC8KGUAacpAAAhACAAUEUEQELoAiEAIAAQgAEFQrH1CCEAQpADIQEgACABEIYBC0LWyZIBIQBC8KGUAacpAAAhASABUEUEQEIAIQEFQgQhASABEEghAQsgARCsASEBIAAgARCDAUK1wpIBIQBCBCEBIAEQSCEBIAEQrAEhASAAIAEQgwFC48mSASEAQvLJkgEhAUIFIQIgAhBIIQIgASACEE4hASAAIAEQgwFCiMqSASEAIAAQcUIDIQAgABBKIQBCBCEBIAEQSiEBIAAgARCGAUKWypIBIQBCACEBIAEQSiEBQgEhAiABIAIQCCEBQgwhAiABIAIQDCEBIAEQqgEhASAAIAEQgwFCpcqSASEAQgchASABEEohASABEKoBIQEgACABEIMBQrrKkgEhAEIKIQEgARBKIQEgARCqASEBIAAgARCDAULJypIBIQBCEyEBIAEQSiEBIAAgARCEAULUypIBIQBCFSEBIAEQSiEBIAAgARCEAULlypIBIQBCFCEBIAEQSiEBIAAgARCEAULyypIBIQAgABBxQgIhACAAEEghAEIDIQEgARBIIQEgACABEIYBEL4BQoDLkgEhAEILIQEgARBKIQEgACABEIQBQonLkgEhAEIMIQEgARBKIQEgACABEIQBQpPLkgEhAEINIQEgARBKIQEgACABEIQBQuG/kgEhACAAEHtCDiEAIAAQSiEAIAAQvAFCDyEAIAAQnAFCkJmUAacpAAAhAEKYmZQBpykAACEBIAAgARCGAUIQIQAgABCcAUKQmZQBpykAACEAQpiZlAGnKQAAIQEgACABEIYBEHlCmcuSASEAIAAQcRB9QpCZlAGnKQAAIQBCmJmUAacpAAAhAUIAIQJCAiEDIAMQSCEDIAIgAxAIIQJCAyEDIAMQSCEDQgAhBEKwzAshBSAEIAUQByEEIAAgASACIAMgBBADIQAgABBsEH5Co8uSASEAQhghASABEEohASAAIAEQhAFC57+SASEAIAAQe0IZIQAgABBKIQAgABC8AUIaIQAgABCdAUKQmZQBpykAACEAQpiZlAGnKQAAIQEgACABEIYBQhshACAAEJ0BQpCZlAGnKQAAIQBCmJmUAacpAAAhASAAIAEQhgEQeUKvy5IBIQAgABBxQhIhACAAEEohACAAEL0BEMEBQpiilAGnKQAAIQAgAFBFBEAQngELCw0BAX5CtcuSASEAIAALDQEBfkKf05IBIQAgAAsNAQF+QqDbkgEhACAACw0BAX5C6eCSASEAIAALDQEBfkLG4ZIBIQAgAAsNAQF+Qp/ikgEhACAACw0BAX5C9uKSASEAIAALDQEBfkKQ5JIBIQAgAAtgAQF+QqCjlAGnIAA3AABCoKOUAacpAAAhAEIFIQEgACABUa0hACAAUEUEQEILIQAFQprokgEhAEKgo5QBpykAACEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQALIAALqwEBAX5CqKOUAacgADcAABB3QgAhAEKwo5QBpyAANwAAAkADQBBGQrCjlAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAUKoo5QBpykAACEAQrCjlAGnKQAAIQEgARC2ASEBIAAgAYMhACAAUEUEQEKwo5QBpykAACEAIAAQqwEhACAAEH8LQrCjlAGnKQAAIQBCASEBIAAgARAHIQBCsKOUAacgADcAAAwACwsQeQsrAQF+QrijlAGnIAA3AABCouiSASEAQrijlAGnKQAAIQEgACABEE4hACAACxgBAX5CAyEBIAAgARAMIQAgAFCtIQAgAAtkAQJ+QsCjlAGnIAA3AABCwKOUAacpAAAhAEIGIQEgACABUa0hAELAo5QBpykAACEBQgghAiABIAJRrSEBIAAgAYQhAELAo5QBpykAACEBQgwhAiABIAJRrSEBIAAgAYQhACAAC6kFAQR+EHdCAiEAQsijlAGnIAA3AAACQANAEEZCyKOUAacpAAAhAEIHIQEgACABU60hACAAUA0BQsijlAGnKQAAIQAgABCxASEAQgAhASABELgBIQEgACABEAghACAAEM4BIQBCyKOUAacpAAAhASABELEBIQEgARCwASEBQsijlAGnKQAAIQIgASACUa0hAULIo5QBpykAACECIAIQsQEhAkLIo5QBpykAACEDIAMQywEhAyACIANRrSECIAEgAoQhASAAIAGDIQAgAFBFBEBCtuiSASEAQsijlAGnKQAAIQFCAiECIAEgAhAIIQEgACABEE4hACAAEH8LQsijlAGnKQAAIQBCASEBIAAgARAHIQBCyKOUAacgADcAAAwACwtCACEAQsijlAGnIAA3AAACQANAEEZCyKOUAacpAAAhAEIDIQEgACABU60hACAAUA0BQtrokgEhAELIo5QBpykAACEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQBCACEBIAEQuAEhASAAIAEQByEAQgwhASAAIAEQDCEAIAAQsAEhACAAELEBIQBCACEBIAEQuAEhASAAIAEQtwEhACAAEM8BIQAgAFBFBEBC3uiSASEAQsijlAGnKQAAIQEgACABEE4hACAAEH8LQsijlAGnKQAAIQBCASEBIAAgARAHIQBCyKOUAacgADcAAAwACwtCACEAIAAQsQEhAEIDIQEgARCxASEBIAAgAVGtIQAgAFBFBEBC8+iSASEAIAAQfwtCASEAIAAQsQEhAEICIQEgARCxASEBIAAgAVGtIQAgAFBFBEBCiOmSASEAIAAQfwtCBCEAIAAQsQEhAEIBIQEgARCxASEBIAAgARAIIQAgABDOASEAIABQRQRAQqzpkgEhACAAEH8LEHkLzQoBBH5CBCEAIAAQsQEhAELQo5QBpyAANwAAQtCjlAGnKQAAIQBCACEBIAEQuAEhASAAIAEQCCEAIAAQzgEhAELQo5QBpykAACEBQgEhAiACELEBIQIgASACEAghASABEM4BIQEgACABhCEAQtijlAGnIAA3AABC0KOUAacpAAAhACAAELIBIQBC0KOUAacpAAAhASABELMBIQEgACABhCEAQtQAIQEgARBKIQEgACABgyEAQu8DIQEgACABgyEAQuCjlAGnIAA3AABC0KOUAacpAAAhAEIJIQEgACABUq0hAELoo5QBpyAANwAAQtCjlAGnKQAAIQAgABCwASEAQgMhASAAIAFSrSEAQtCjlAGnKQAAIQEgARCwASEBQgUhAiABIAJSrSEBIAAgAYMhAELwo5QBpyAANwAAEHZCzOmSASEAIAAQekLX6ZIBIQAgABB6Qt7pkgEhAELYo5QBpykAACEBIAAgARCFAULm6ZIBIQBC4KOUAacpAAAhAUIAIQIgASACUq0hASAAIAEQhQFC9umSASEAQuijlAGnKQAAIQEgACABEIUBQobqkgEhAELwo5QBpykAACEBIAAgARCFAUKd6pIBIQAgABBxEIIBEHhCqeqSASEAIAAQcULgo5QBpykAACEAIAAQzAFCsuqSASEAQtijlAGnKQAAIQFC4KOUAacpAAAhAkIAIQMgAiADUq0hAiABIAKDIQFC6KOUAacpAAAhAiABIAKDIQFC8KOUAacpAAAhAiABIAKDIQEgAVBFBEBCueqSASEBBULE6pIBIQELIAAgARCDARB4QgAhAEL4o5QBpyAANwAAQgAhAEKApJQBpyAANwAAQgAhAEKIpJQBpyAANwAAAkADQBBGQoiklAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAUKIpJQBpykAACEAIAAQsQEhACAAELYBIQBC+KOUAacpAAAhASAAIAGEIQBC+KOUAacgADcAAEKIpJQBpykAACEAIAAQsQEhAEIDIQEgACABEAwhACAAELYBIQBCgKSUAacpAAAhASAAIAGEIQBCgKSUAacgADcAAEKIpJQBpykAACEAQgEhASAAIAEQByEAQoiklAGnIAA3AAAMAAsLQs/qkgEhACAAEHpC1+qSASEAIAAQe0KApJQBpykAACEAIAB7IQBCASEBIAAgAVGtIQAgAFBFBEBC3+qSASEAQoCklAGnKQAAIQFCASECIAEgAhAIIQFCAiECIAEgAhBLIQEgACABEE4hACAAEH8LEHlC8eqSASEAQoPrkgEhAUL4o5QBpykAACECIAJ7IQJCASEDIAIgAxAIIQIgASACEE4hASAAIAEQgwFCq+uSASEAQoCklAGnKQAAIQEgAXshAUIBIQIgASACUa0hASABUEUEQEK665IBIQEFQsXrkgEhAQsgACABEIMBEHhC5uuSASEAIAAQekLt65IBIQBCAiEBIAEQsQEhAUIAIQIgAhC4ASECIAEgAhAIIQFCDCECIAEgAhAMIQEgARC2ASEBQssRIQIgASACgyEBQgAhAiABIAJSrSEBIAAgARCFAULkwJIBIQBCAiEBIAEQsQEhAUIBIQIgAhCxASECIAEgAhAIIQFCDCECIAEgAhAMIQEgARC2ASEBQssRIQIgASACgyEBQgAhAiABIAJSrSEBIAAgARCFAUL+wJIBIQBCAiEBIAEQsQEhAUIFIQIgAhCxASECIAEgAhAIIQFCDCECIAEgAhAMIQEgARC2ASEBQssRIQIgASACgyEBQgAhAiABIAJSrSEBIAAgARCFARB4EHgLjQMBBH5C8+uSASEAIAAQcRDQAULm65IBIQAgABB6QgAhAEKQpJQBpyAANwAAAkADQBBGQpCklAGnKQAAIQBCAyEBIAAgAVOtIQAgAFANAUL565IBIQBCkKSUAacpAAAhASAAIAEQTiEAQgIhASABELEBIQFCkKSUAacpAAAhAkICIQMgAiADUa0hAiACUEUEQEIFIQIgAhCxASECBUKQpJQBpykAACECIAIQuAEhAgsgASACEAghAUIMIQIgASACEAwhASABELYBIQFCyxEhAiABIAKDIQFCACECIAEgAlKtIQEgACABEIUBQpCklAGnKQAAIQBCASEBIAAgARAHIQBCkKSUAacgADcAAAwACwsQeEKK7JIBIQBCmeySASEBIAAgARCDAULK7JIBIQBCIyEBIAEQRCEBIAAgARCEAULf7JIBIQAgABB7QuvskgEhACAAEH9CvO2SASEAIAAQf0KW7pIBIQAgABB/Qs3ukgEhACAAEH9Cue+SASEAIAAQf0KK8JIBIQAgABB/EHkLEgEBfkLFASEBIAAgAYMhACAAC/UFAQN+QqjwkgEhACAAEHtCBSEAIAAQSiEAIAAQsgEhACAAEIABQgYhACAAEEohACAAELIBIQAgABCAARB5QrjwkgEhACAAEHtCCCEAIAAQSiEAIAAQsgEhACAAEIABQgkhACAAEEohACAAELIBIQAgABCAARB5QsnwkgEhACAAEHtC2AAhACAAEEohACAAEIABQtkAIQAgABBKIQAgABCAARB5QtrwkgEhACAAEHtCzQAhACAAEEohACAAEIABQs4AIQAgABBKIQAgABCAAULPACEAIAAQSiEAIAAQgAEQeULh8JIBIQBCDiEBIAEQSiEBIAEQsgEhASAAIAEQhAFC6/CSASEAQg4hASABEEohASABELMBIQEgACABEIQBQvXwkgEhAELQACEBIAEQSiEBIAEQqwEhASAAIAEQgwFC+vCSASEAQtEAIQEgARBKIQEgARCqASEBIAAgARCDAUKE8ZIBIQAgABB7EHdC4wAhACAAEEohACAAEKsBIQAgABB/QuQAIQAgABBKIQBC4gAhASABEEohASAAIAEQCiEAQuEAIQEgARBKIQEgACABEAghAEKYpJQBpyAANwAAQpiklAGnKQAAIQBC4gAhASABEEohASAAIAEQhgFC5QAhACAAEEohAELiACEBIAEQSiEBIAAgARAKIQBC4QAhASABEEohASAAIAEQCCEAQuIAIQEgARBKIQEgACABEIYBEHkQd0LmACEAIAAQSiEAIAAQqwEhACAAEH9CmKSUAacpAAAhAEL4ACEBIAAgARAKIQBC5wAhASABEEohAULiACECIAIQSiECIAEgAhAKIQEgACABEAchAELiACEBIAEQSiEBQvgAIQIgASACEAohASAAIAEQhgFCmKSUAacpAAAhAEL4ACEBIAAgARAKIQBC6AAhASABEEohAULiACECIAIQSiECIAEgAhAKIQEgACABEAchAELiACEBIAEQSiEBQvgAIQIgASACEAohASAAIAEQhgEQeRB5C7AHAQR+QpDxkgEhACAAEHtCACEAQqCklAGnIAA3AAACQANAEEZCoKSUAacpAAAhAEICIQEgACABU60hACAAUA0BQqCklAGnKQAAIQBC2AAhASAAIAEQByEAIAAQSiEAQqiklAGnIAA3AABCoKSUAacpAAAhAELfACEBIAAgARAHIQAgABBKIQBCsKSUAacgADcAABB2QpjxkgEhAEKopJQBpykAACEBIAAgARCEAUKd8ZIBIQBCqKSUAacpAAAhASABENMBIQEgACABEIQBQqfxkgEhAEKwpJQBpykAACEBIAAgARCEAUKx8ZIBIQBCqKSUAacpAAAhAUI4IQIgASACgyEBIAAgARCEAUK78ZIBIQBC/gAhASABEEohAUKgpJQBpykAACECQgMhAyACIAMQCiECQgohAyACIAMQByECIAEgAhAOIQFCByECIAEgAoMhASABEK4BIQEgACABEIMBQsTxkgEhACAAEHFCqKSUAacpAAAhAELVACEBIAEQSiEBIAAgAYMhACAAUEUEQEKgpJQBpykAACEAIABQRQRAQtHxkgEhAAVC1vGSASEACyAAEH8FEIIBC0Lb8ZIBIQBC6fGSASEBQrCklAGnKQAAIQIgASACEE4hASAAIAEQgwFCivKSASEAQrCklAGnKQAAIQFCACECIAEgAlKtIQFCqKSUAacpAAAhAkI4IQMgAiADgyECQgAhAyACIANSrSECIAEgAoMhASAAIAEQhQFCmvKSASEAQqiklAGnKQAAIQFCAiECIAEgAoMhASABUEUEQEKq8pIBIQFC0wAhAiACEEohAiABIAIQTiEBBULJ8pIBIQELIAAgARCDAULQ8pIBIQAgABB7QgAhAEK4pJQBpyAANwAAAkADQBBGQriklAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAUKopJQBpykAACEAQs0DIQEgACABgyEAQriklAGnKQAAIQEgARC2ASEBIAAgAYMhACAAUEUEQELd8pIBIQBCuKSUAacpAAAhASAAIAEQTiEAIAAQfwtCuKSUAacpAAAhAEIBIQEgACABEAchAEK4pJQBpyAANwAADAALC0KopJQBpykAACEAQgIhASAAIAGDIQBCACEBIAAgAVKtIQBC0wAhASABEEohAUICIQIgASACUa0hASAAIAGDIQAgAFBFBEBCoPOSASEAIAAQfwsQeRB4QqCklAGnKQAAIQBCASEBIAAgARAHIQBCoKSUAacgADcAAAwACwsQeQvkBgEEfkK185IBIQAgABB6QgAhACAAEEohAEIBIQEgACABEAghAEIMIQEgACABEAwhAELApJQBpyAANwAAQrvzkgEhACAAEHtCwKSUAacpAAAhACAAELwBEMkBIQBCwKSUAacpAAAhASAAIAEQTiEAIAAQf0LApJQBpykAACEAQgQhASAAIAEQCyEAQvgAIQEgACABEAchACAAEIABEHlCwPOSASEAQsCklAGnKQAAIQFCCSECIAEgAlGtIQEgAVBFBEBCzPOSASEBBULc85IBIQELIAAgARCDAULl85IBIQBCwKSUAacpAAAhAUIJIQIgASACUa0hASABUEUEQELx85IBIQEFQoX0kgEhAQsgACABEIMBQs0AIQAgABBKIQBCyKSUAacgADcAAEKN9JIBIQAgABB7QsiklAGnKQAAIQAgABCAARDKASEAQsiklAGnKQAAIQFCASECIAEgAhAIIQFCAyECIAEgAhAKIQEgACABEE4hACAAEH9CyKSUAacpAAAhAEICIQEgACABEAohAEKBASEBIAAgARAHIQAgABCAAULIpJQBpykAACEAQgIhASAAIAEQCiEAQoIBIQEgACABEAchACAAEIABEHlCk/SSASEAQtsAIQEgARBKIQFCASECIAEgAlGtIQFC2wAhAiACEEohAkICIQMgAiADUa0hAiABIAKEIQEgAVBFBEAQygEhAULIpJQBpykAACECQgEhAyACIAMQCCECQgMhAyACIAMQCiECQtsAIQMgAxBKIQMgAiADEAchAiABIAIQTiEBBUKi9JIBIQELIAAgARCDAUKq9JIBIQBC1wAhASABEEohASAAIAEQhAFCwPSSASEAQtsAIQEgARBKIQEgARCuASEBIAAgARCDAULh8JIBIQBC3AAhASABEEohASABEK4BIQEgACABEIMBQsb0kgEhAELdACEBIAEQSiEBIAEQrgEhASAAIAEQgwFCz/SSASEAQt4AIQEgARBKIQEgARCuASEBIAAgARCDAULV9JIBIQBC1AAhASABEEohASAAIAEQhAFC4vSSASEAQtUAIQEgARBKIQEgACABEIQBQvH0kgEhAELWACEBIAEQSiEBIAAgARCEAUL+9JIBIQBC2gAhASABEEohASAAIAEQhQEQ1QEQeAtGAQF+QtCklAGnIAA3AABC0KSUAacpAAAhACAAEBghAEI/IQEgACABUa0hACAAUEUEQBCCAQVC0KSUAacpAAAhACAAEH8LC+IEAQR+QgohACAAEEohAELYpJQBpyAANwAAQhMhACAAEEohAEIBIQEgACABEAghAELgpJQBpyAANwAAQtIAIQAgABBKIQBC6KSUAacgADcAABDDASEAQtiklAGnKQAAIQFCCSECIAEgAhAKIQFC4KSUAacpAAAhAiABIAIQByEBIAAgARBOIQBC8KSUAacgADcAABDEASEAQtiklAGnKQAAIQFCCSECIAEgAhAKIQFC4KSUAacpAAAhAiABIAIQByEBIAAgARBOIQBC+KSUAacgADcAABDFASEAQtiklAGnKQAAIQFCByECIAEgAhAKIQFC6KSUAacpAAAhAiABIAIQByEBIAAgARBOIQBCgKWUAacgADcAAELYpJQBpykAACEAQgohASAAIAFRrSEAQg4hASABEEohAUIBIQIgASACUa0hASAAIAGDIQBCDSEBIAEQSiEBQgghAiABIAJRrSEBIAAgAYMhAEIUIQEgARBKIQFCAyECIAEgAlOtIQEgACABgyEAQgIhASABEEohASABUK0hASAAIAGDIQBCiKWUAacgADcAAELYpJQBpykAACEAQgkhASAAIAFRrSEAQuiklAGnKQAAIQFCACECIAEgAlGtIQFC6KSUAacpAAAhAkIGIQMgAiADUa0hAiABIAKEIQEgACABgyEAQpCllAGnIAA3AABC2KSUAacpAAAhAEIFIQEgACABUa0hAELYpJQBpykAACEBQgghAiABIAJRrSEBIAAgAYQhAELopJQBpykAACEBQgMhAiABIAJRrSEBIAAgAYMhAEKYpZQBpyAANwAAC68BAQJ+Qoz1kgEhACAAEHsQxgEhAELYpJQBpykAACEBIAAgARBOIQAgABB/QvCklAGnKQAAIQAgABDXARB5QpH1kgEhACAAEHsQxwEhAELYpJQBpykAACEBIAAgARBOIQAgABB/QviklAGnKQAAIQAgABDXARB5Qpb1kgEhACAAEHsQyAEhAELYpJQBpykAACEBIAAgARBOIQAgABB/QoCllAGnKQAAIQAgABDXARB5C+ECAQF+QqCllAGnIAE3AABCqKWUAacgADcAAAJAA0AQRkKopZQBpykAACEAIAAQGCEAQqCllAGnKQAAIQEgARAYIQEgACABUa0hAEKopZQBpykAACEBIAEQGCEBQvwAIQIgASACUq0hASAAIAGDIQBCqKWUAacpAAAhASABEBghAUIAIQIgASACUq0hASAAIAGDIQAgAFANAUKgpZQBpykAACEAQgEhASAAIAEQByEAQqCllAGnIAA3AABCqKWUAacpAAAhAEIBIQEgACABEAchAEKopZQBpyAANwAADAALC0KopZQBpykAACEAIAAQGCEAQvwAIQEgACABUa0hAEKopZQBpykAACEBIAEQGCEBIAFQrSEBIAAgAYQhAEKgpZQBpykAACEBIAEQGCEBQvwAIQIgASACUa0hAUKgpZQBpykAACECIAIQGCECIAJQrSECIAEgAoQhASAAIAGDIQAgAAuACAEDfkKb9ZIBIQAgABB6QqT1kgEhAEIBIQEgARBKIQFCASECIAEgAhAIIQFCDCECIAEgAhAMIQEgARCqASEBIAAgARCDAUKt9ZIBIQBCDSEBIAEQSiEBQgEhAiABIAIQByEBIAAgARCEAUKy9ZIBIQBC6KSUAacpAAAhASABEKsBIQEgACABEIMBQr31kgEhAEL+ACEBIAEQSiEBQgQhAiABIAIQDiEBQgchAiABIAKDIQEgARCuASEBIAAgARCDAULK9ZIBIQBC/gAhASABEEohAUIDIQIgASACgyEBIAEQrwEhASAAIAEQgwFC0/WSASEAQv4AIQEgARBKIQFCByECIAEgAhAOIQFCByECIAEgAoMhASABEK4BIQEgACABEIMBQtz1kgEhACAAEHpCACEAQrCllAGnIAA3AAACQANAEEZCsKWUAacpAAAhAEIHIQEgACABU60hACAAUA0BQv8AIQAgABBKIQBCsKWUAacpAAAhASABELYBIQEgACABgyEAIABQRQRAQrCllAGnKQAAIQAgABCrASEAQuP1kgEhAUKwpZQBpykAACECIAEgAhBOIQEgACABEIMBC0KwpZQBpykAACEAQgEhASAAIAEQByEAQrCllAGnIAA3AAAMAAsLEHhCAiEAIAAQSiEAIABQRQRAENkBQqL2kgEhAELwpJQBpykAACEBQviklAGnKQAAIQIgASACENoBIQEgAVBFBEBCrfaSASEBBUK29pIBIQELIAAgARCDAQVCjPWSASEAIAAQcRCCAUKR9ZIBIQAgABBxEIIBQpb1kgEhACAAEHEQggFCovaSASEAQsX2kgEhASAAIAEQgwELQtP2kgEhACAAEHFCiKWUAacpAAAhACAAUEUEQBB3QuiklAGnKQAAIQBCBSEBIAAgAVGtIQAgAFBFBEBC5PaSASEABULq9pIBIQALIAAQf0KApZQBpykAACEAIAAQ1wEQeQUQggELQvD2kgEhACAAEHtCiKWUAacpAAAhACAAUEUEQEL99pIBIQAgABB/C0ICIQAgABBKIQBC2KSUAacpAAAhAUIJIQIgASACUa0hASAAIAGDIQBC4KSUAacpAAAhAUIGIQIgASACUa0hASAAIAGDIQAgAFBFBEBCuveSASEAIAAQfwtCkKWUAacpAAAhAEICIQEgARBKIQFC6KSUAacpAAAhAiACUK0hAiABIAKEIQEgACABgyEAIABQRQRAQur3kgEhACAAEH8LQpillAGnKQAAIQBCAiEBIAEQSiEBIAAgAYMhACAAUEUEQELYpJQBpykAACEAQgUhASAAIAFRrSEAIABQRQRAQpz4kgEhAAVCzviSASEACyAAEH8LEHkQeAsrAQF+QrillAGnIAA3AABCg/mSASEAQrillAGnKQAAIQEgACABEE4hACAAC5wBAQF+QsCllAGnIAA3AABCwKWUAacpAAAhAEIYIQEgACABEAghAEIFIQEgACABEAshAEIFIQEgACABEAohAEIcIQEgACABEAchACAAEEohAELIpZQBpyAANwAAQg8hACAAEEohAELIpZQBpykAACEBIAAgARAKIQBCwKWUAacpAAAhASABEEohASAAIAEQByEAQtCllAGnIAA3AAALYgEGfhB9QtCllAGnKQAAIQBCyKWUAacpAAAhAUIAIQJCAyEDIAMQSiEDIAIgAxAIIQJCBCEDIAMQSiEDQgAhBEKwzAshBSAEIAUQByEEIAAgASACIAMgBBADIQAgABBsEH4L8gEBBn5C0KWUAacpAAAhAEKInpQBpykAACEBQsillAGnKQAAIQIgACABIAIQEyEAQgMhASABEEohAUKInpQBpykAACECQgQhAyADEEohAyABIAIgAxATIQEgACABEAghAEIDIQEgARBKIQFCiJ6UAacpAAAhAkIEIQMgAxBKIQMgASACIAMQFCEBQgQhAiACEEohAkLQpZQBpykAACEDQoielAGnKQAAIQRCyKWUAacpAAAhBSADIAQgBRAUIQNCyKWUAacpAAAhBCABIAIgAyAEEBEhASAAIAEQByEAQpCdlAGnKQAAIQEgACABEAchACAAC94CAQN+QgAhAELYpZQBpyAANwAAAkADQBBGQtillAGnKQAAIQBCAyEBIAAgAVOtIQAgAFANAUIdIQBC2KWUAacpAAAhAUIFIQIgASACEAohASAAIAEQByEAQuCllAGnIAA3AAAQdkKn+ZIBIQBC2KWUAacpAAAhASABENwBIQEgACABEIMBQq31kgEhAELgpZQBpykAACEBIAEQSiEBQgEhAiABIAIQByEBIAAgARCEAUKt+ZIBIQBC4KWUAacpAAAhAUIBIQIgASACEAchASABEEohASABEKoBIQEgACABEIMBQrL5kgEhACAAEHFC4KWUAacpAAAhAEICIQEgACABEAchACAAEN0BEN4BQrj5kgEhACAAEHFC4KWUAacpAAAhAEIDIQEgACABEAchACAAEN0BEN4BEHhC2KWUAacpAAAhAEIBIQEgACABEAchAELYpZQBpyAANwAADAALCwtPAQF+QuillAGnIAA3AABC6KWUAacpAAAhAEIHIQEgACABWa0hACAAUEUEQBCCAQVCvPmSASEAQuillAGnKQAAIQEgACABEE4hACAAEH8LC40NAQR+QuP5kgEhACAAEHpC6vmSASEAIAAQexDgARB5QvX5kgEhAEL/+ZIBIQEgACABEIMBQsL6kgEhACAAEHpCy/qSASEAIAAQcULpACEAIAAQnAFCkJmUAacpAAAhAEKYmZQBpykAACEBIAAgARCGAULT+pIBIQBCCyEBIAEQSiEBQiAhAiABIAIQDiEBIAEQqgEhASAAIAEQgwFC3fqSASEAIAAQekIAIQBC8KWUAacgADcAAAJAA0AQRkLwpZQBpykAACEAQgUhASAAIAFTrSEAIABQDQFC8KWUAacpAAAhAEIEIQEgACABEAohAELqACEBIAAgARAHIQBC+KWUAacgADcAAELwpZQBpykAACEAIAAQrAEhACAAEHpC5fqSASEAQvillAGnKQAAIQEgARBKIQEgACABEIQBQur6kgEhAEL4pZQBpykAACEBQgEhAiABIAIQByEBIAEQSiEBIAEQqgEhASAAIAEQgwFC8PqSASEAQvillAGnKQAAIQFCAiECIAEgAhAHIQEgARBKIQEgARCqASEBIAAgARCDAUKvy5IBIQBC+KWUAacpAAAhAUIDIQIgASACEAchASABEEohASABEK0BIQEgACABEIMBEHhC8KWUAacpAAAhAEIBIQEgACABEAchAELwpZQBpyAANwAADAALCxB4EHhC9/qSASEAIAAQekL9+pIBIQBCAiEBIAEQSiEBIAFQRQRAQoP7kgEhAQVCivuSASEBCyAAIAEQgwFCpPWSASEAQtiklAGnKQAAIQEgARCqASEBIAAgARCDAUKt9ZIBIQBC4KSUAacpAAAhAUIBIQIgASACEAchASAAIAEQhAEQ2QFCpPuSASEAQvCklAGnKQAAIQFC+KSUAacpAAAhAiABIAIQ2gEhASAAIAEQhQFCr/uSASEAIAAQe0LYpJQBpykAACEAQgkhASAAIAFRrSEAQuCklAGnKQAAIQFCBiECIAEgAlGtIQEgACABgyEAIABQRQRAQrX7kgEhACAAEH8LQpCllAGnKQAAIQAgAFBFBEBC6veSASEAIAAQfwtCmKWUAacpAAAhACAAUEUEQELL+5IBIQAgABB/CxB5QvH7kgEhACAAEHtCkKWUAacpAAAhAELopJQBpykAACEBQgYhAiABIAJRrSEBIAAgAYMhACAAUEUEQBB3QoH8kgEhACAAEH9Ch/ySASEAIAAQfxB5EHdClPySASEAIAAQf0Ka/JIBIQAgABB/EHkLEHkQeEK+/JIBIQAgABB6Qsb8kgEhACAAEHFCEiEAIAAQSiEAIAAQvQFC0fySASEAQoijlAGnKQAAIQEgACABEIUBQt/8kgEhAEKIo5QBpykAACEBQoCjlAGnKQAAIQIgASAChCEBIAAgARCFARB4QvD8kgEhAEL+ACEBIAEQSiEBQgIhAiABIAIQDiEBQgMhAiABIAKDIQEgARCvASEBIAAgARCDAUKI/ZIBIQBC/gAhASABEEohAUICIQIgASACEA4hAUIDIQIgASACgyEBQv4AIQIgAhBKIQJCAyEDIAIgA4MhAiABIAJSrSEBIAAgARCFAUKc/ZIBIQAgABB6Qq35kgEhAEKn/ZIBIQFCDiECIAIQSiECQgQhAyACIAMQDCECIAEgAhBOIQEgACABEIMBQr39kgEhAEIOIQEgARBKIQFCAyECIAEgAlGtIQEgAVBFBEBCyP2SASEBBULn/ZIBIQELIAAgARCDAULu/ZIBIQAgABBxQtAAIQAgABBKIQAgABDhAUL8/ZIBIQAgABB6QgAhAEKAppQBpyAANwAAAkADQBBGQoCmlAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAUIOIQAgABBKIQAgABCyASEAQoCmlAGnKQAAIQEgARC2ASEBIAAgAYMhACAAUEUEQEKAppQBpykAACEAIAAQqwEhACAAEHFCgKaUAacpAAAhACAAEOEBC0KAppQBpykAACEAQgEhASAAIAEQByEAQoCmlAGnIAA3AAAMAAsLEHhCjv6SASEAIAAQcRDAARB4Qpv+kgEhAEIOIQEgARBKIQEgARCyASEBQoADIQIgASACgyEBIAAgARCEAUKgopQBpykAACEAIABQRQRAQqX+kgEhACAAEHpCsv6SASEAIAAQcRDQAUK4/pIBIQAgABBxENEBQsL+kgEhAELI/pIBIQEgACABEIMBEHgLQv3+kgEhAEKL/5IBIQEgACABEIMBEHgLJwEBfhDCAUIKIQAgABBIIQAgAFBFBEAQ1AEQ1gEQ2AEQ2wEQ4gELC+YJAQJ+QssPIQBC+AAhASAAIAEQRULkDSEAQvkAIQEgACABEEVCtAwhAEL6ACEBIAAgARBFQrAaIQBC+wAhASAAIAEQRULPDyEAQvwAIQEgACABEEVCgBkhAEL9ACEBIAAgARBFQssNIQBC/gAhASAAIAEQRUKkDCEAQv8AIQEgACABEEVC5QwhAEKAASEBIAAgARBFQqQIIQBCgQEhASAAIAEQRUKqDSEAQoIBIQEgACABEEVC0gohAEKDASEBIAAgARBFQp8bIQBChAEhASAAIAEQRUKkCCEAQoUBIQEgACABEEVCyw8hAEKGASEBIAAgARBFQrYOIQBChwEhASAAIAEQRULLDSEAQogBIQEgACABEEVCyw8hAEKJASEBIAAgARBFQssNIQBCigEhASAAIAEQRUK0GiEAQosBIQEgACABEEVCtBwhAEKMASEBIAAgARBFQrQeIQBCjQEhASAAIAEQRULdDSEAQo4BIQEgACABEEVCtAghAEKPASEBIAAgARBFQrUeIQBCkAEhASAAIAEQRUK7DiEAQpEBIQEgACABEEVCtAohAEKSASEBIAAgARBFQqAfIQBCkwEhASAAIAEQRUKwCiEAQpQBIQEgACABEEVCyR0hAEKVASEBIAAgARBFQqAcIQBClgEhASAAIAEQRUKgGSEAQpcBIQEgACABEEVCzw0hAEKYASEBIAAgARBFQpAPIQBCmQEhASAAIAEQRUKwGCEAQpoBIQEgACABEEVC4BAhAEKbASEBIAAgARBFQtwOIQBCnAEhASAAIAEQRUKgGSEAQp0BIQEgACABEEVCnwshAEKeASEBIAAgARBFQrIOIQBCnwEhASAAIAEQRUKfDyEAQqABIQEgACABEEVCoBghAEKhASEBIAAgARBFQssPIQBCogEhASAAIAEQRUK0CCEAQqMBIQEgACABEEVCyQ8hAEKkASEBIAAgARBFQssPIQBCpQEhASAAIAEQRUK0ECEAQqYBIQEgACABEEVCnA8hAEKnASEBIAAgARBFQrQIIQBCqAEhASAAIAEQRUKsHCEAQqkBIQEgACABEEVCpAwhAEKqASEBIAAgARBFQqUMIQBCqwEhASAAIAEQRUKrDSEAQqwBIQEgACABEEVC+w4hAEKtASEBIAAgARBFQp8LIQBCrgEhASAAIAEQRUKtDCEAQq8BIQEgACABEEVC6wQhAELQACEBIAAgARBFQp4rIQBC0QAhASAAIAEQRUK6LCEAQtIAIQEgACABEEVC0jMhAELTACEBIAAgARBFQqomIQBC1AAhASAAIAEQRUKQ2wAhAELVACEBIAAgARBFQoDzACEAQtYAIQEgACABEEVCASEAQtoAIQEgACABEEVCAiEAQtsAIQEgACABEEVCAyEAQtwAIQEgACABEEVCBCEAQt0AIQEgACABEEVCByEAQt4AIQEgACABEEVCCSEAQt8AIQEgACABEEVCCiEAQuAAIQEgACABEEVCDCEAQuEAIQEgACABEEVCECEAQuIAIQEgACABEEVCFCEAQuMAIQEgACABEEVCGCEAQuQAIQEgACABEEVCGyEAQuUAIQEgACABEEVCHiEAQuYAIQEgACABEEVCKCEAQucAIQEgACABEEVCLSEAQugAIQEgACABEEVCPCEAQukAIQEgACABEEULJwEBfkLX/5IBIQEgACABEAchACAAEBghAEIwIQEgACABEAghACAACygBAX5C8/+SASEBIAAgARAHIQAgABAYIQBCwQAhASAAIAEQCCEAIAALJwEBfkKPgJMBIQEgACABEAchACAAEBghAEIwIQEgACABEAghACAACycBAX5C1IGTASEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQAgAAszAQF+QgQhASAAIAEQDCEAQuGBkwEhASAAIAEQByEAIAAQGCEAQjAhASAAIAEQCCEAIAALJwEBfkIGIQEgACABEAwhAELmgZMBIQEgACABEAchACAAEBghACAAC4gBAQJ+QhshASAAIAEQDCEAQgkhASAAIAEQDCEAQoimlAGnIAA3AABCiKaUAacpAAAhAEIDIQEgACABUq0hAEKIppQBpykAACEBQgUhAiABIAJSrSEBIAAgAYMhAEKIppQBpykAACEBQgchAiABIAJSrSEBIAAgAYMhAEIDIQEgACABEAohACAAC04BAX5CAiECIAEgAhAKIQFCkKaUAacgATcAAELQACEBIAAgARAHIQAgABBEIQBCkKaUAacpAAAhASAAIAEQDiEAQgMhASAAIAGDIQAgAAsTAQF+QgAhAEKYppQBpyAANwAAC8QBAQF+QqCmlAGnIAE3AABCqKaUAacgADcAAEKoppQBpykAACEAIAAQcUKoppQBpykAACEAQu2BkwEhASAAIAEQHCEAQqCmlAGnKQAAIQFCAiECIAEgAhAMIQEgACABhCEAIABQRQRAQqCmlAGnKQAAIQBCAiEBIAAgARCGAQVCoKaUAacpAAAhAEICIQEgACABEAshACAAEIABC0KYppQBpykAACEAQqCmlAGnKQAAIQEgACABEAchAEKYppQBpyAANwAAC6cQAQV+QvKBkwEhACAAEHFCgIKTASEAIAAQXCEAQrCmlAGnIAA3AABCsKaUAacpAAAhACAAUEUEQEKwppQBpykAACEAIAAQGCEAIABQRQRAQrCmlAGnKQAAIQAgABBoQpCZlAGnKQAAIQBCACEBIAAgAVmtIQBCkJmUAacpAAAhAUKYmZQBpykAACECQugCIQMgAiADEAohAiABIAJTrSEBIAAgAYMhACAAEBdCkJmUAacpAAAhAEIDIQEgACABEAohAEKYmZQBpykAACEBQgohAiABIAIQCiEBIAAgARALIQBCuKaUAacgADcAAEIAIQAgABBKIQBCASEBIAAgARAIIQBCwKaUAacgADcAAEKNgpMBIQAgABBcIQBCyKaUAacgADcAAELIppQBpykAACEAIABQrSEAIABQRQRAQpuCkwEhAELIppQBpyAANwAAC0LIppQBpykAACEAQpuCkwEhASAAIAEQHCEAIABQRQRAQsCmlAGnKQAAIQBC0KaUAacgADcAAEK4ppQBpykAACEAQtimlAGnIAA3AAAFQsimlAGnKQAAIQBCoYKTASEBIAAgARAcIQAgABAXQsCmlAGnKQAAIQBC2KaUAacgADcAAEK4ppQBpykAACEAQtCmlAGnIAA3AAALQtCmlAGnKQAAIQBCCSEBIAAgARALIQBC4KaUAacgADcAAELYppQBpykAACEAQgkhASAAIAEQCyEAQuimlAGnIAA3AABC0KaUAacpAAAhAEIEIQEgACABEAshAELwppQBpyAANwAAQtimlAGnKQAAIQBCBCEBIAAgARALIQBC+KaUAacgADcAAELgppQBpykAACEAIAAQsAEhAELoppQBpykAACEBIAEQsAEhASAAIAEQ7AEhAEKAp5QBpyAANwAAQuimlAGnKQAAIQAgABCwASEAQuCmlAGnKQAAIQEgARCwASEBIAAgARDsASEAQoinlAGnIAA3AAAQdkKngpMBIQAgABB6EO0BQq6CkwEhAELoppQBpykAACEBIAEQ6QEhAULgppQBpykAACECIAIQ6QEhAiABIAJZrSEBQgIhAiABIAIQCiEBIAAgARDuAUK0gpMBIQBCu4KTASEBQuCmlAGnKQAAIQIgAhDoASECQgQhAyACIAMQCiECQuimlAGnKQAAIQMgAxDoASEDIAIgAxAHIQIgASACEAchASABEBghAUIwIQIgASACEAghASAAIAEQ7gFC7YGTASEAQvCmlAGnKQAAIQFC+KaUAacpAAAhAiABIAIQCCEBIAEQ6wEhAUL4ppQBpykAACECQvCmlAGnKQAAIQMgAiADEAghAiACEOsBIQIgASACEAchASAAIAEQ7gFCzIKTASEAQvCmlAGnKQAAIQEgARDmASEBQg4hAiABIAIQCiEBQvimlAGnKQAAIQIgAhDmASECIAEgAhAHIQEgARDnASEBQgIhAiABIAIQCiEBIAAgARDuAULRgpMBIQBCgKeUAacpAAAhAUIDIQIgASACUa0hASABUEUEQEIKIQEFQtiCkwEhAUKAp5QBpykAACECQgMhAyACIAMQCiECQoinlAGnKQAAIQMgAiADEAchAiABIAIQByEBIAEQGCEBQjAhAiABIAIQCCEBCyAAIAEQ7gFC4oKTASEAQueCkwEhAULwppQBpykAACECIAIQ5QEhAkIDIQMgAiADEAohAkL4ppQBpykAACEDIAMQ5QEhAyACIAMQByECIAEgAhAHIQEgARAYIQFCMCECIAEgAhAIIQFCAiECIAEgAhAKIQEgACABEO4BQuimlAGnKQAAIQBC4KaUAacpAAAhASAAIAEQtwEhAEKQp5QBpyAANwAAQpCnlAGnKQAAIQBCAiEBIAAgAVGtIQBCkKeUAacpAAAhAUIFIQIgASACUa0hASAAIAGEIQBCkKeUAacpAAAhAUIGIQIgASACUa0hASAAIAGEIQBCkKeUAacpAAAhAUIIIQIgASACUa0hASAAIAGEIQBCkKeUAacpAAAhAUIJIQIgASACUa0hASAAIAGEIQBCkKeUAacpAAAhAUIMIQIgASACUa0hASAAIAGEIQBCmKeUAacgADcAAELxgpMBIQBCmKeUAacpAAAhASABUK0hAUIOIQIgASACEAohASAAIAEQ7gFC8KaUAacpAAAhACAAEOoBIQBC+KaUAacpAAAhASABEOoBIQEgACABUq0hAEKgp5QBpyAANwAAQvmCkwEhAEKgp5QBpykAACEBQhAhAiABIAIQCiEBIAAgARDuARB4Qo7DkgEhACAAEHFCmKaUAacpAAAhAEICIQEgACABEIYBQv6CkwEhACAAEHtCmKeUAacpAAAhAEKgp5QBpykAACEBIAAgAYMhAEKAp5QBpykAACEBQoinlAGnKQAAIQIgASACUa0hAUKAp5QBpykAACECQgIhAyACIANZrSECIAEgAoMhASAAIAGDIQAgAFBFBEBCiYOTASEAIAAQfwtCoKeUAacpAAAhACAAUK0hAELgppQBpykAACEBQuimlAGnKQAAIQIgASACUa0hAULwppQBpykAACECQvimlAGnKQAAIQMgAiADUq0hAiABIAKDIQFC8KaUAacpAAAhAkL4ppQBpykAACEDIAIgA1GtIQJC0KaUAacpAAAhA0LYppQBpykAACEEIAMgBFKtIQMgAiADgyECIAEgAoQhASAAIAGDIQAgAFBFBEBCpYOTASEAIAAQfwsQeUK+g5MBIQBCxoOTASEBIAAgARCDARB4BRCCAQsFEIIBCwsxAQF+QoiclAGnIAA3AAAQjgEhAEKInJQBpykAACEBIAEQGCEBIAFQrSEBIAEQFyAAC/IFAQN+Qq+EkwEhACAAEHFCt4STASEAIAAQXCEAQqinlAGnIAA3AABCv4STASEAIAAQXCEAQrCnlAGnIAA3AABCqKeUAacpAAAhACAAUK0hACAAUEUEQELGhJMBIQBCqKeUAacgADcAAAtCsKeUAacpAAAhACAAUK0hACAAUEUEQELGhJMBIQBCsKeUAacgADcAAAtCqKeUAacpAAAhACAAEBghAEKwp5QBpykAACEBIAEQGCEBIAAgAYQhACAAUEUEQEKop5QBpykAACEAIAAQ8AEhAEK4p5QBpyAANwAAQrCnlAGnKQAAIQAgABDwASEAQrinlAGnKQAAIQEgACABEAghAELAp5QBpyAANwAAQsCnlAGnKQAAIQBCACEBIAAgAVWtIQAgABAXQseEkwEhAEKgnZQBpykAACEBQoCjBSECIAEgAhALIQFCASECIAEgAhAHIQFCByECIAEgAhAMIQEgACABEAchACAAEBghAEIwIQEgACABEAghAELIp5QBpyAANwAAEHZCvoOTASEAQs+EkwEhASAAIAEQgwFC+YSTASEAQv+EkwEhASAAIAEQgwFCnIWTASEAIAAQe0K4p5QBpykAACEAQgghASAAIAEQCiEAQsinlAGnKQAAIQFCwKeUAacpAAAhAiABIAIQCiEBIAAgARAHIQBCCCEBIAAgARCGAUK4p5QBpykAACEAQgghASAAIAEQCiEAQsinlAGnKQAAIQFCASECIAEgAhAHIQFCwKeUAacpAAAhAiABIAIQCiEBIAAgARAHIQBCCCEBIAAgARCGARB5QqeFkwEhACAAEHtCuKeUAacpAAAhAEIPIQEgACABEAohAELAp5QBpykAACEBQgchAiABIAIQCiEBIAAgARAHIQBCDyEBIAAgARCGAUK4p5QBpykAACEAQg8hASAAIAEQCiEAQsCnlAGnKQAAIQFCCCECIAEgAhAKIQEgACABEAchAEIPIQEgACABEIYBEHkQeAUQggELC5IBAQN+QgAhAELQp5QBpyAANwAAAkADQBBGQtCnlAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAULQp5QBpykAACEAIAAQtAEhACAAEMMCIQBC0KeUAacpAAAhAUKwASECIAEgAhAHIQEgACABEEVC0KeUAacpAAAhAEIBIQEgACABEAchAELQp5QBpyAANwAADAALCwtOAQF+QtinlAGnIAE3AABCsAEhASAAIAEQByEAIAAQRCEAQtinlAGnKQAAIQFCBCECIAEgAhAKIQEgACABEA4hAEIPIQEgACABgyEAIAALsQIBA35Cr4WTASEAIAAQekIAIQBC4KeUAacgADcAAAJAA0AQRkLgp5QBpykAACEAQgkhASAAIAFTrSEAIABQDQFC4KeUAacpAAAhACAAEKsBIQAgABB6QgAhAELop5QBpyAANwAAAkADQBBGQuinlAGnKQAAIQBCECEBIAAgAVOtIQAgAFANAUKwmZQBpykAACEAIABQRQRAQraFkwEhAAVC8IWTASEAC0Lop5QBpykAACEBIAAgARBOIQBC4KeUAacpAAAhAULop5QBpykAACECIAEgAhDzASEBIAAgARCEAULop5QBpykAACEAQgEhASAAIAEQByEAQuinlAGnIAA3AAAMAAsLEHhC4KeUAacpAAAhAEIBIQEgACABEAchAELgp5QBpyAANwAADAALCxB4C6QLAQN+QpqGkwEhACAAEHpCACEAQvCnlAGnIAA3AAACQANAEEZC8KeUAacpAAAhAEIMIQEgACABU60hACAAUA0BQgAhAELwp5QBpykAACEBQtwBIQIgASACEAchASAAIAEQSULwp5QBpykAACEAQgEhASAAIAEQByEAQvCnlAGnIAA3AAAMAAsLQqeGkwEhACAAEHpCACEAQvinlAGnIAA3AAACQANAEEZC+KeUAacpAAAhAEIHIQEgACABU60hACAAUA0BQvinlAGnKQAAIQAgABCrASEAIAAQe0IAIQBC8KeUAacgADcAAAJAA0AQRkLwp5QBpykAACEAQgwhASAAIAFTrSEAIABQDQFCACEAQvinlAGnKQAAIQFCDCECIAEgAhAKIQFC8KeUAacpAAAhAiABIAIQByEBQqwCIQIgASACEAchASAAIAEQSULwp5QBpykAACEAQgEhASAAIAEQByEAQvCnlAGnIAA3AAAMAAsLQgAhAEKAqJQBpyAANwAAAkADQBBGQoColAGnKQAAIQBCCCEBIAAgAVOtIQAgAFANAUKAqJQBpykAACEAQgchASAAIAFRrSEAIABQRQRAQgAhACAAELgBIQAFQoColAGnKQAAIQAgABCxASEAC0KIqJQBpyAANwAAQoColAGnKQAAIQBCByEBIAAgARAKIQBC+KeUAacpAAAhASAAIAEQByEAQvgAIQEgACABEAchACAAEEQhAEKQqJQBpyAANwAAEHdCACEAQvCnlAGnIAA3AAACQANAEEZC8KeUAacpAAAhAEIMIQEgACABU60hACAAUA0BQpColAGnKQAAIQBC8KeUAacpAAAhAUKIqJQBpykAACECIAEgAhAIIQFCDCECIAEgAhAMIQEgACABEA4hAEIBIQEgACABgyEAQpiolAGnIAA3AABCmKiUAacpAAAhACAAEIABQvinlAGnKQAAIQBCDCEBIAAgARAKIQBC8KeUAacpAAAhASAAIAEQByEAQqwCIQEgACABEAchAEKgqJQBpyAANwAAQqColAGnKQAAIQAgABBIIQBCmKiUAacpAAAhASAAIAEQByEAQqColAGnKQAAIQEgACABEElC8KeUAacpAAAhAELcASEBIAAgARAHIQAgABBIIQBCmKiUAacpAAAhASAAIAEQByEAQvCnlAGnKQAAIQFC3AEhAiABIAIQByEBIAAgARBJQvCnlAGnKQAAIQBCASEBIAAgARAHIQBC8KeUAacgADcAAAwACwsQeUKAqJQBpykAACEAQgEhASAAIAEQByEAQoColAGnIAA3AAAMAAsLEHlC+KeUAacpAAAhAEIBIQEgACABEAchAEL4p5QBpyAANwAADAALCxB4QrCGkwEhACAAEHpCACEAQvinlAGnIAA3AAACQANAEEZC+KeUAacpAAAhAEIHIQEgACABU60hACAAUA0BQvinlAGnKQAAIQAgABCrASEAIAAQe0IAIQBC8KeUAacgADcAAAJAA0AQRkLwp5QBpykAACEAQgwhASAAIAFTrSEAIABQDQFC+KeUAacpAAAhAEIMIQEgACABEAohAELwp5QBpykAACEBIAAgARAHIQBCrAIhASAAIAEQByEAIAAQSCEAIAAQgAFC8KeUAacpAAAhAEIBIQEgACABEAchAELwp5QBpyAANwAADAALCxB5QvinlAGnKQAAIQBCASEBIAAgARAHIQBC+KeUAacgADcAAAwACwsQeEK3hpMBIQAgABB7QgAhAELwp5QBpyAANwAAAkADQBBGQvCnlAGnKQAAIQBCDCEBIAAgAVOtIQAgAFANAULwp5QBpykAACEAQtwBIQEgACABEAchACAAEEghACAAEIABQvCnlAGnKQAAIQBCASEBIAAgARAHIQBC8KeUAacgADcAAAwACwsQeRB4C5MFAQN+Qr2GkwEhACAAEHpCACEAQqiolAGnIAA3AAACQANAEEZCqKiUAacpAAAhAEIHIQEgACABU60hACAAUA0BQqiolAGnKQAAIQAgABCrASEAIAAQekIAIQBCsKiUAacgADcAAAJAA0AQRkKwqJQBpykAACEAQgchASAAIAFTrSEAIABQDQFCsKiUAacpAAAhACAAEKsBIQAgABB6QqiolAGnKQAAIQBCsKiUAacpAAAhASAAIAFRrSEAIABQRQRAQsiGkwEhAELQhpMBIQEgACABEIMBQtWGkwEhACAAEHEQggFC34aTASEAIAAQcRCCAQVCqKiUAacpAAAhAEKwqJQBpykAACEBIAAgARDsASEAQgEhASAAIAEQCCEAQriolAGnIAA3AABCsKiUAacpAAAhACAAELEBIQBCqKiUAacpAAAhASABELEBIQEgACABEAghAEIMIQEgACABEAwhAELAqJQBpyAANwAAQsColAGnKQAAIQBCASEBIAAgAVmtIQBCwKiUAacpAAAhAUIDIQIgASACV60hASAAIAGDIQBCwKiUAacpAAAhAUIJIQIgASACWa0hASAAIAGEIQBCAiEBIAAgARAKIQBCASEBIAAgARAIIQBCyKiUAacgADcAAELIhpMBIQBCuKiUAacpAAAhASAAIAEQhAFC1YaTASEAQsiolAGnKQAAIQEgACABEIQBQt+GkwEhAEK4qJQBpykAACEBQsiolAGnKQAAIQIgASACEAchASAAIAEQhAELEHhCsKiUAacpAAAhAEIBIQEgACABEAchAEKwqJQBpyAANwAADAALCxB4QqiolAGnKQAAIQBCASEBIAAgARAHIQBCqKiUAacgADcAAAwACwsQeAsUABDkARD0ARD1ARD2ARDvARDxAQuHAgECfkLQqJQBpyAANwAAQtColAGnKQAAIQBCByEBIAAgAVmtIQAgAFBFBEBC6IaTASEABULQqJQBpykAACEAIAAQsQEhAELQqJQBpykAACEBIAEQywEhASAAIAFRrSEAIABQRQRAQvmGkwEhAAVC0KiUAacpAAAhACAAELEBIQBC0KiUAacpAAAhASABEMsBIQFCBiECIAEgAhAHIQFCDCECIAEgAhAMIQEgACABUa0hACAAUEUEQEKBh5MBIQAFQtColAGnKQAAIQAgABCxASEAIAAQsAEhAELQqJQBpykAACEBIAAgAVGtIQAgAFBFBEBCjYeTASEABUKRh5MBIQALCwsLIAALQAEBfkIAIQBC2KiUAacgADcAAEIAIQBC4KiUAacgADcAAEIAIQBC6KiUAacgADcAAEIAIQBC8KiUAacgADcAAAt4AQN+QuColAGnKQAAIQAgABC4ASEAQvColAGnIAA3AABCl4eTASEAQuColAGnKQAAIQEgARDNASEBIAAgARCDAUKhh5MBIQBC4KiUAacpAAAhASABUK0hAULQopQBpykAACECIAJQrSECIAEgAoQhASAAIAEQhQEL9wEBA35C6KiUAacpAAAhACAAELIBIQBC+KiUAacgADcAAELoqJQBpykAACEAIAAQswEhAEKAqZQBpyAANwAAQuiolAGnKQAAIQAgABCwASEAQoiplAGnIAA3AABCrfmSASEAQuiolAGnKQAAIQEgACABEIQBQo30kgEhAELoqJQBpykAACEBQvColAGnKQAAIQIgASACELcBIQEgACABEIQBQvXwkgEhAEKIqZQBpykAACEBIAEQqwEhASAAIAEQgwFC4fCSASEAIAAQcUL4qJQBpykAACEAIAAQzAFC6/CSASEAIAAQcUKAqZQBpykAACEAIAAQzAEL0AIBAn5CkKmUAacgADcAAEKQqZQBpykAACEAIABQrSEAIABQRQRAQgAhACAAELEBIQBC8KiUAacpAAAhASAAIAFRrSEAIABQRQRAQgEhAAVCAiEACwVCkKmUAacpAAAhACAAELYBIQBC1AAhASABEEohASAAIAGDIQAgAFBFBEBCASEABUKQqZQBpykAACEAIAAQtgEhAELVACEBIAEQSiEBIAAgAYMhACAAUEUEQEICIQAFQgMhAAsLC0KYqZQBpyAANwAAQpiplAGnKQAAIQBCAiEBIAAgAVGtIQBCkKmUAacpAAAhAUIHIQIgASACU60hASAAIAGDIQAgAFBFBEBCkKmUAacpAAAhACAAELEBIQBCkKmUAacpAAAhASABEMsBIQEgACABUa0hACAAUEUEQEIEIQBCmKmUAacgADcAAAsLQpiplAGnKQAAIQAgAAuKCwEEfkLwqJQBpykAACEAQqidlAGnKQAAIQEgACABEAchAEIMIQEgACABEAwhAEKgqZQBpyAANwAAQqqHkwEhAEKgqZQBpykAACEBIAAgARCEAUK2h5MBIQBCoKmUAacpAAAhASABELABIQEgARCrASEBIAAgARCDAUKgqZQBpykAACEAQvColAGnIAA3AABCwoeTASEAIAAQe0IAIQBCqKmUAacgADcAAEIAIQBCsKmUAacgADcAAAJAA0AQRkKoqZQBpykAACEAQgkhASAAIAFTrSEAIABQDQFCqKmUAacpAAAhACAAELEBIQBCoKmUAacpAAAhASAAIAEQtwEhAEK4qZQBpyAANwAAQqiplAGnKQAAIQAgABD8ASEAQsCplAGnIAA3AABCwKmUAacpAAAhAEICIQEgACABUa0hACAAUEUEQEKwqZQBpykAACEAQqiplAGnKQAAIQEgARC2ASEBIAAgAYQhAEKwqZQBpyAANwAAC0LAqZQBpykAACEAQgEhASAAIAFRrSEAQtkHIQFCuKmUAacpAAAhAkIBIQMgAiADEAghAiABIAIQDiEBQgEhAiABIAKDIQEgACABgyEAIABQRQRAEHZC0oeTASEAQhghASAAIAEQhAFC2IeTASEAQqiplAGnKQAAIQEgARCrASEBIAAgARCDAUKN9JIBIQBCuKmUAacpAAAhASAAIAEQhAFC34eTASEAQuSHkwEhASAAIAEQgwEQeAtCqKmUAacpAAAhAEIHIQEgACABUa0hACAAUEUEQBB2QtKHkwEhAEIYIQEgACABEIQBQtiHkwEhAEKLwZIBIQEgACABEIMBQo30kgEhAEK4qZQBpykAACEBIAAgARCEAULfh5MBIQBC7IeTASEBIAAgARCDARB4C0LAqZQBpykAACEAQgIhASAAIAFRrSEAQqQIIQFCuKmUAacpAAAhAkIBIQMgAiADEAghAiABIAIQDiEBQgEhAiABIAKDIQEgACABgyEAIABQRQRAEHZC0oeTASEAQhkhASAAIAEQhAFC2IeTASEAQqiplAGnKQAAIQEgARCrASEBIAAgARCDAUKN9JIBIQBCuKmUAacpAAAhASAAIAEQhAFC34eTASEAQuSHkwEhASAAIAEQgwEQeAtCwKmUAacpAAAhAEIBIQEgACABUa0hAEK4qZQBpykAACEBQgYhAiABIAJRrSEBQriplAGnKQAAIQJCDCEDIAIgA1GtIQIgASAChCEBIAAgAYMhACAAUEUEQBB2QtKHkwEhAEIZIQEgACABEIQBQtiHkwEhAEKoqZQBpykAACEBIAEQqwEhASAAIAEQgwFCjfSSASEAQriplAGnKQAAIQEgACABEIQBQt+HkwEhAEL2h5MBIQEgACABEIMBEHgLQqiplAGnKQAAIQBCASEBIAAgARAHIQBCqKmUAacgADcAAAwACwtCACEAQqiplAGnIAA3AAACQANAEEZCqKmUAacpAAAhAEIMIQEgACABU60hACAAUA0BQvColAGnKQAAIQBCqKmUAacpAAAhASAAIAEQByEAQgwhASAAIAEQDCEAIAAQsgEhAEKwqZQBpykAACEBIAAgAYMhAELIqZQBpyAANwAAQsiplAGnKQAAIQAgAHshAEIBIQEgACABVa0hACAAUEUEQBB2QtKHkwEhAEIZIQEgACABEIQBQo30kgEhAEKoqZQBpykAACEBQgEhAiABIAIQByEBIAAgARCEAUKOiJMBIQAgABBxQsiplAGnKQAAIQAgABDMAULfh5MBIQBCloiTASEBIAAgARCDAUKziJMBIQBCxIiTASEBIAAgARCDARB4C0KoqZQBpykAACEAQgEhASAAIAEQByEAQqiplAGnIAA3AAAMAAsLEHkLowQBBH5C44iTASEAIAAQekIAIQBC0KmUAacgADcAAAJAA0AQRkLQqZQBpykAACEAQgkhASAAIAFTrSEAIABQDQFC+KiUAacpAAAhAEKAqZQBpykAACEBIAAgAYQhAELYqJQBpykAACEBIAAgAYQhAELQqZQBpykAACEBIAEQtgEhASAAIAGDIQAgAFBFBEBC0KmUAacpAAAhACAAEKsBIQAgABB6QgAhAELYqZQBpyAANwAAAkADQBBGQtiplAGnKQAAIQBCBiEBIAAgAVOtIQAgAFANAUKwmZQBpykAACEAIABQRQRAQvKIkwEhAAVChomTASEAC0LYqZQBpykAACEBIAAgARBOIQBC0KmUAacpAAAhAUKUiZMBIQJC2KmUAacpAAAhAyACIAMQByECIAIQGCECQjAhAyACIAMQCCECIAEgAhDzASEBIAAgARCEAULYqZQBpykAACEAQgEhASAAIAEQByEAQtiplAGnIAA3AAAMAAsLEHgLQtCplAGnKQAAIQBCASEBIAAgARAHIQBC0KmUAacgADcAAAwACwsQeEK4xZIBIQAgABB7QgghAELQqZQBpyAANwAAAkADQBBGQtCplAGnKQAAIQBCEiEBIAAgAVOtIQAgAFANARB9QpuJkwEhACAAEGxC0KmUAacpAAAhACAAEG0QfkLQqZQBpykAACEAQgEhASAAIAEQByEAQtCplAGnIAA3AAAMAAsLEHkLvgkBBH4Q+wFC+KiUAacpAAAhACAAUEUEQEL4qJQBpykAACEAQp+JkwEhAQVCgKmUAacpAAAhACAAUEUEQEKAqZQBpykAACEAQqqJkwEhAQVCiKmUAacpAAAhACAAELYBIQBCsYmTASEBCwtC4KmUAacgATcAAELYqJQBpyAANwAAQvHCkgEhAELgqZQBpykAACEBIAAgARCDAUK/iZMBIQAgABBxQtiolAGnKQAAIQAgABDMAUL68JIBIQBCiKmUAacpAAAhASABELEBIQEgACABEIQBQseJkwEhAEL4qJQBpykAACEBQoCplAGnKQAAIQIgASAChCEBQoiplAGnKQAAIQIgAhC2ASECIAEgAoMhAUIAIQIgASACUq0hASAAIAEQhQFC1ImTASEAIAAQekIAIQBC6KmUAacgADcAAEIAIQBC8KmUAacgADcAAEIAIQBC+KmUAacgADcAAEIAIQBCgKqUAacgADcAAEIAIQBCiKqUAacgADcAAAJAA0AQRkLoqZQBpykAACEAQgkhASAAIAFTrSEAIABQDQFC6KmUAacpAAAhACAAELYBIQBC2KiUAacpAAAhAUL4qJQBpykAACECIAEgAoQhAUKAqZQBpykAACECIAEgAoQhASAAIAGDIQAgAFBFBEBC6KmUAacpAAAhACAAEPwBIQBCkKqUAacgADcAAELoqZQBpykAACEAIAAQqwEhAELjiZMBIQFCkKqUAacpAAAhAiABIAIQTiEBIAAgARCDAULYqJQBpykAACEAQuiplAGnKQAAIQEgARC2ASEBIAAgAYMhACAAUEUEQELwqZQBpykAACEAQpCqlAGnKQAAIQFCASECIAEgAlGtIQEgACABEAchAELwqZQBpyAANwAAQviplAGnKQAAIQBCkKqUAacpAAAhAUICIQIgASACUa0hASAAIAEQByEAQviplAGnIAA3AABCgKqUAacpAAAhAEKQqpQBpykAACEBQgMhAiABIAJRrSEBIAAgARAHIQBCgKqUAacgADcAAEKIqpQBpykAACEAQpCqlAGnKQAAIQFCBCECIAEgAlGtIQEgACABEAchAEKIqpQBpyAANwAACwtC6KmUAacpAAAhAEIBIQEgACABEAchAELoqZQBpyAANwAADAALCxB4QoqKkwEhACAAEHpC5IeTASEAQvCplAGnKQAAIQEgACABEIQBQuyHkwEhAEL4qZQBpykAACEBIAAgARCEAUKi9JIBIQBCgKqUAacpAAAhASAAIAEQhAFCmYqTASEAQoiqlAGnKQAAIQEgACABEIQBEHhCoIqTASEAQoCqlAGnKQAAIQFCACECIAEgAlKtIQFC8KmUAacpAAAhAkL4qZQBpykAACEDIAIgAxAIIQIgAhBNIQJCgKqUAacpAAAhAyACIANXrSECIAEgAoMhASABUEUEQEK56pIBIQEFQvCplAGnKQAAIQFC+KmUAacpAAAhAiABIAJVrSEBIAFQRQRAQuSHkwEhAQVC+KmUAacpAAAhAULwqZQBpykAACECIAEgAlWtIQEgAVBFBEBC7IeTASEBBUKxipMBIQELCwsgACABEIMBQsKKkwEhAELSipMBIQEgACABEIMBEP4BC+cBAQJ+QtyKkwEhACAAEHtCACEAQuColAGnIAA3AAACQANAEEZC4KiUAacpAAAhAEIDIQEgACABU60hACAAUA0BQuColAGnKQAAIQAgABC4ASEAQvColAGnIAA3AAAQd0IAIQBC6KiUAacgADcAAAJAA0AQRkLoqJQBpykAACEAQgwhASAAIAFTrSEAIABQDQEQdhD7ARB4QuiolAGnKQAAIQBCASEBIAAgARAHIQBC6KiUAacgADcAAAwACwsQeULgqJQBpykAACEAQgEhASAAIAEQByEAQuColAGnIAA3AAAMAAsLEHkL0gQBA34QdkLiipMBIQBC6YqTASEBIAAgARCDAUKgjJMBIQBCqJ2UAacpAAAhAUIBIQIgASACEAchASAAIAEQhAFCpYyTASEAQqidlAGnKQAAIQFCDCECIAEgAhAMIQFCASECIAEgAhAHIQEgACABEIQBQrKMkwEhAELQopQBpykAACEBIAFQrSEBIAAgARCFAUK9jJMBIQBC0KKUAacpAAAhASABUEUEQELCjJMBIQEFQs2MkwEhAQsgACABEIMBQt2MkwEhAELtjJMBIQEgACABEIMBQpyNkwEhAEKyjZMBIQEgACABEIMBQtmNkwEhACAAEHpCsuqSASEAQrnqkgEhASAAIAEQgwFC6I2TASEAIAAQe0IbIQAgABCAAUIcIQAgABCAARB5Qu+NkwEhAEL2jZMBIQEgACABEIMBEHgQ9QFC3IqTASEAIAAQe0IAIQBC4KiUAacgADcAAAJAA0AQRkLgqJQBpykAACEAQgMhASAAIAFTrSEAIABQDQEQdhD6AULa8JIBIQAgABB7QgAhAEKYqpQBpyAANwAAAkADQBBGQpiqlAGnKQAAIQBCDCEBIAAgAVOtIQAgAFANAUKYqpQBpykAACEAQvColAGnKQAAIQEgACABEAchAEIMIQEgACABEAwhAELoqJQBpyAANwAAEHYQ/wEQeEKYqpQBpykAACEAQgEhASAAIAEQByEAQpiqlAGnIAA3AAAMAAsLEHkQ/QEQeELgqJQBpykAACEAQgEhASAAIAEQByEAQuColAGnIAA3AAAMAAsLEHkQeAuoAwEEfhCAAkLKjpMBIQAgABBxEIECQt+OkwEhACAAEHpCACEAQqCqlAGnIAA3AAACQANAEEZCoKqUAacpAAAhAEICIQEgACABU60hACAAUA0BQqCqlAGnKQAAIQAgAFBFBEBCjfSSASEABUKt+ZIBIQALIAAQe0IAIQBC4KiUAacgADcAAAJAA0AQRkLgqJQBpykAACEAQgMhASAAIAFTrSEAIABQDQEQdhD6AUKgqpQBpykAACEAIABQRQRAQvColAGnKQAAIQBCqJ2UAacpAAAhASAAIAEQByEAQgwhASAAIAEQDCEABULYopQBpykAACEAC0LoqJQBpyAANwAAQuiOkwEhAELujpMBIQFC6KiUAacpAAAhAkLwqJQBpykAACEDIAIgAxAIIQJCDCEDIAIgAxAMIQIgASACEE4hASAAIAEQgwFCm/WSASEAIAAQehD/ARB4EHhC4KiUAacpAAAhAEIBIQEgACABEAchAELgqJQBpyAANwAADAALCxB5QqCqlAGnKQAAIQBCASEBIAAgARAHIQBCoKqUAacgADcAAAwACwsQeAvFAgECfkKoqpQBpyAANwAAEH1CGyEAQrCqlAGnIAA3AAACQANAEEZCsKqUAacpAAAhACAAUA0BQrCqlAGnKQAAIQBCASEBIAAgARAIIQBCsKqUAacgADcAAEKwqpQBpykAACEAQgQhASAAIAEQCiEAQgkhASAAIAEQCyEAQqiqlAGnKQAAIQEgACABEAchAEK4qpQBpyAANwAAQriqlAGnKQAAIQAgABBIIQBCuKqUAacpAAAhAUIBIQIgASACEAchASABEEghAUIJIQIgASACEA0hASAAIAGEIQBCsKqUAacpAAAhAUIEIQIgASACEAohAUIJIQIgASACEAwhASAAIAEQDiEAQg8hASAAIAGDIQBCwKqUAacgADcAAELnkJMBIQBCwKqUAacpAAAhASAAIAEQByEAIAAQGCEAIAAQawwACwsQfgupAgEDfkL4kJMBIQBC7AAhASAAIAEQhAFCj5GTASEAQqmRkwEhASAAIAEQgwFC2pGTASEAQgAhAULIqpQBpyABNwAAQgAhAULQqpQBpyABNwAAAkADQBBGQtCqlAGnKQAAIQFCDCECIAEgAlOtIQEgAVANAULQqpQBpykAACEBQqwCIQIgASACEAchASABEEghASABUEUEQELIqpQBpykAACEBQtCqlAGnKQAAIQIgAhC2ASECIAEgAoQhAULIqpQBpyABNwAAC0LQqpQBpykAACEBQgEhAiABIAIQByEBQtCqlAGnIAE3AAAMAAsLQsiqlAGnKQAAIQEgACABEIQBQu2RkwEhACAAEHFCrAIhACAAEIMCQoKSkwEhACAAEHFCugIhACAAEIMCC7IFAQV+QpeSkwEhACAAEHtCACEAQuiolAGnIAA3AAACQANAEEZC6KiUAacpAAAhAEIMIQEgACABU60hACAAUA0BQgAhAELYqpQBpyAANwAAQgAhAELgqpQBpyAANwAAAkADQBBGQuCqlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAULoqJQBpykAACEAQuCqlAGnKQAAIQEgARC1ASEBQoDYjuHvACECIAEgAhALIQEgACABEAghAEIMIQEgACABEAwhAELoqpQBpyAANwAAQuiqlAGnKQAAIQBCBiEBIAAgAVGtIQBC4KqUAacpAAAhAUICIQIgASACUa0hAULoqpQBpykAACECQgMhAyACIANRrSECQuiqlAGnKQAAIQNCByEEIAMgBFGtIQMgAiADhCECIAEgAoMhASAAIAGEIQBC4KqUAacpAAAhAUIEIQIgASACUa0hAULoqpQBpykAACECQgQhAyACIANRrSECQuiqlAGnKQAAIQNCCCEEIAMgBFGtIQMgAiADhCECIAEgAoMhASAAIAGEIQBC4KqUAacpAAAhAUIGIQIgASACUa0hAULoqpQBpykAACECQgIhAyACIANRrSECQuiqlAGnKQAAIQNCCSEEIAMgBFGtIQMgAiADhCECIAEgAoMhASAAIAGEIQAgAFBFBEBC2KqUAacpAAAhAELgqpQBpykAACEBIAEQtgEhASAAIAGEIQBC2KqUAacgADcAAAtC4KqUAacpAAAhAEIBIQEgACABEAchAELgqpQBpyAANwAADAALC0LYqpQBpykAACEAIAAQgAFC2KqUAacpAAAhAELoqJQBpykAACEBQroCIQIgASACEAchASAAIAEQSULoqJQBpykAACEAQgEhASAAIAEQByEAQuiolAGnIAA3AAAMAAsLEHkQhAILmBIBA35CppKTASEAQqidlAGnKQAAIQFCASECIAEgAhAHIQEgACABEIQBQrCSkwEhAEKonZQBpykAACEBQgwhAiABIAIQCyEBQgEhAiABIAIQByEBIAAgARCEAUK2kpMBIQBCqJ2UAacpAAAhASAAIAEQhAFCxJKTASEAQtiilAGnKQAAIQEgACABEIQBQtCSkwEhAELQopQBpykAACEBIAAgARCFAULjkpMBIQAgABB7QtiilAGnKQAAIQBCACEBIAEQuAEhASAAIAEQtwEhACAAEIABQtiilAGnKQAAIQBCASEBIAEQuAEhASAAIAEQtwEhACAAEIABQtiilAGnKQAAIQBCAiEBIAEQuAEhASAAIAEQtwEhACAAEIABEHlC8ZKTASEAIAAQekKy6pIBIQBC/ZKTASEBIAAgARCDAUKUw5IBIQAgABBxQqihlAGnKQAAIQAgABCHAUK3k5MBIQAgABBxQtiflAGnKQAAIQBCgJTr3AMhASABub0hASAAvyABv6K9IQAgAL+esCEAIAAQhwFC8cKSASEAQoDAkgEhASABEFwhASABUEUEQELGk5MBIQEFQs2TkwEhAQsgACABEIMBQsL+kgEhAELUk5MBIQEgACABEIMBEHhC35OTASEAIAAQekIAIQBC8KqUAacgADcAAAJAA0AQRkLwqpQBpykAACEAQgkhASAAIAFTrSEAIABQDQFC8KqUAacpAAAhACAAEKsBIQAgABBxQvCqlAGnKQAAIQAgABC0ASEAIAAQhwFC8KqUAacpAAAhAEIBIQEgACABEAchAELwqpQBpyAANwAADAALCxB4QvCTkwEhACAAEHpCACEAQvCqlAGnIAA3AAACQANAEEZC8KqUAacpAAAhAEIJIQEgACABU60hACAAUA0BQvCqlAGnKQAAIQAgABCrASEAIAAQcULwqpQBpykAACEAIAAQtQEhACAAEIcBQvCqlAGnKQAAIQBCASEBIAAgARAHIQBC8KqUAacgADcAAAwACwsQeEKDlJMBIQAgABB6QgAhAELwqpQBpyAANwAAAkADQBBGQvCqlAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAULwqpQBpykAACEAIAAQqwEhACAAEHpCrfmSASEAQvCqlAGnKQAAIQEgARCxASEBIAAgARCEAULwqpQBpykAACEAIAAQtAEhAEIDIQEgACABEAohAEKAyK+gJSEBIAAgARALIQBC+KqUAacgADcAAEKRlJMBIQBC+KqUAacpAAAhAUIEIQIgASACEAshAUIBIQIgASACEAchASAAIAEQhAFC5fqSASEAQviqlAGnKQAAIQFCBCECIAEgAhAMIQFCASECIAEgAhAHIQEgACABEIQBQpuUkwEhAEL4qpQBpykAACEBQgwhAiABIAIQDCEBIAAgARCEAULtv5IBIQAgABBxQvCqlAGnKQAAIQAgABC0ASEAIAAQhwFCo5STASEAIAAQcULwqpQBpykAACEAIAAQtQEhACAAEIcBQtrwkgEhACAAEHtC8KqUAacpAAAhACAAELEBIQBCACEBIAEQuAEhASAAIAEQtwEhACAAEIABQvCqlAGnKQAAIQAgABCxASEAQgEhASABELgBIQEgACABELcBIQAgABCAAULwqpQBpykAACEAIAAQsQEhAEICIQEgARC4ASEBIAAgARC3ASEAIAAQgAEQeUKrlJMBIQBC8KqUAacpAAAhASABEPgBIQEgACABEIMBEHhC8KqUAacpAAAhAEIBIQEgACABEAchAELwqpQBpyAANwAADAALCxB4QrOUkwEhACAAEHpCsuqSASEAQsGUkwEhASAAIAEQgwFC0cOSASEAIAAQekKQ8ZIBIQAgABB7QgAhACAAELgBIQAgABCAAUIBIQAgABC4ASEAIAAQgAFCAiEAIAAQuAEhACAAEIABEHlC9JSTASEAIAAQcUL/AyEAIAAQzAFCgJWTASEAIAAQe0IAIQBC6KiUAacgADcAAAJAA0AQRkLoqJQBpykAACEAQgwhASAAIAFTrSEAIABQDQFC6KiUAacpAAAhACAAELIBIQAgABCAAULoqJQBpykAACEAIAAQsgEhAELoqJQBpykAACEBQqwCIQIgASACEAchASAAIAEQSULoqJQBpykAACEAQgEhASAAIAEQByEAQuiolAGnIAA3AAAMAAsLEHlCl5KTASEAIAAQe0IAIQBC6KiUAacgADcAAAJAA0AQRkLoqJQBpykAACEAQgwhASAAIAFTrSEAIABQDQFC6KiUAacpAAAhACAAELMBIQAgABCAAULoqJQBpykAACEAIAAQswEhAELoqJQBpykAACEBQroCIQIgASACEAchASAAIAEQSULoqJQBpykAACEAQgEhASAAIAEQByEAQuiolAGnIAA3AAAMAAsLEHkQhAIQeEKjlJMBIQAgABB6QvSUkwEhACAAEHFC/wMhACAAEMwBQpDxkgEhACAAEHtCACEAIAAQuAEhACAAEIABQgEhACAAELUBIQBCgNiO4e8AIQEgACABEAshACAAEIABQgAhACAAELUBIQBCgNiO4e8AIQEgACABEAshACAAEIABEHlCgJWTASEAIAAQe0IAIQBC6KiUAacgADcAAAJAA0AQRkLoqJQBpykAACEAQgwhASAAIAFTrSEAIABQDQFCACEAQoCrlAGnIAA3AABCACEAQvCqlAGnIAA3AAACQANAEEZC8KqUAacpAAAhAEIJIQEgACABU60hACAAUA0BQvCqlAGnKQAAIQAgABC1ASEAQoDYjuHvACEBIAAgARALIQBC6KiUAacpAAAhASAAIAFRrSEAIABQRQRAQoCrlAGnKQAAIQBC8KqUAacpAAAhASABELYBIQEgACABhCEAQoCrlAGnIAA3AAALQvCqlAGnKQAAIQBCASEBIAAgARAHIQBC8KqUAacgADcAAAwACwtCgKuUAacpAAAhACAAEIABQoCrlAGnKQAAIQBC6KiUAacpAAAhAUKsAiECIAEgAhAHIQEgACABEElC6KiUAacpAAAhAEIBIQEgACABEAchAELoqJQBpyAANwAADAALCxB5EIUCEHgQeAv8AwECfkKIq5QBpyABNwAAQpCrlAGnIAA3AABCiKuUAacpAAAhAEKQq5QBpykAACEBIAAgARAIIQBCgKCwjb0KIQEgACABEAwhAEKYq5QBpyAANwAAQpirlAGnKQAAIQBCgPiCrRYhASAAIAEQCyEAQqCrlAGnIAA3AABCkJWTASEAQpirlAGnKQAAIQFCgPCF2iwhAiABIAIQCyEBQgEhAiABIAIQByEBIAAgARCEAUKWlZMBIQBCoKuUAacpAAAhASABUK0hASABUEUEQEKdlZMBIQEFQqCrlAGnKQAAIQFCOSECIAEgAlmtIQEgAVBFBEBCqJWTASEBQqCrlAGnKQAAIQJCOSEDIAIgAxAIIQIgASACEE4hAQVCwZWTASEBQqCrlAGnKQAAIQJCASEDIAIgAxAIIQJCByEDIAIgAxAMIQIgASACEE4hAQsLIAAgARCDAULylZMBIQBCiKuUAacpAAAhAUKQq5QBpykAACECIAEgAhAHIQFCgKCwjb0KIQIgASACEAwhAUIDIQIgASACEAohAUKAoL6BlQEhAiABIAIQCyEBQgEhAiABIAIQByEBIAAgARCEAUKRlJMBIQBCiKuUAacpAAAhAUIDIQIgASACEAohAUKAoL6BlQEhAiABIAIQCyEBQgEhAiABIAIQByEBIAAgARCEAQvxAgEEfkL3lZMBIQAgABB6QgAhACAAELQBIQBCASEBIAEQtAEhASAAIAEQhwIQeEKBlpMBIQAgABB6QgAhACAAELUBIQBCASEBIAEQtQEhASAAIAEQhwJClJaTASEAQqCWkwEhASAAIAEQgwFCzZaTASEAQtuWkwEhAUKgnZQBpykAACECQoCjBSEDIAIgAxALIQJCByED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QsEfIQEgACABUa0hAELSAyEBIAAgARBJQrCrlAGnKQAAIQBCjxwhASAAIAFRrSEAQtMDIQEgACABEElCACEAQsirlAGnIAA3AABCDyEAQtCrlAGnIAA3AABCACEAQsCrlAGnIAA3AAACQANAEEZCwKuUAacpAAAhAEIEIQEgACABU60hACAAUA0BQgAhAELYq5QBpyAANwAAQgAhAELgq5QBpyAANwAAQgAhAELoq5QBpyAANwAAAkADQBBGQuirlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAULoq5QBpykAACEAIAAQsQEhAEIAIQEgARC4ASEBIAAgARAIIQBCDCEBIAAgARAMIQAgABC2ASEAQvCrlAGnIAA3AABC1AAhACAAEEohAELoq5QBpykAACEBIAEQtgEhASAAIAGDIQBCACEBIAAgAVKtIQBC1gAhASABEEohAULoq5QBpykAACECIAIQtgEhAiABIAKDIQFCACECIAEgAlKtIQFCwKuUAacpAAAhAkLoq5QBpykAACEDQgIhBCADIAQQCyEDIAIgAxAOIQJCASEDIAIgA4MhAiABIAKDIQEgACABhCEAIABQRQRAQtirlAGnKQAAIQBC8KuUAacpAAAhASAAIAGEIQBC2KuUAacgADcAAAVC4KuUAacpAAAhAELwq5QBpykAACEBIAAgAYQhAELgq5QBpyAANwAAC0Loq5QBpykAACEAQgEhASAAIAEQByEAQuirlAGnIAA3AAAMAAsLQtirlAGnKQAAIQBCyQQhASAAIAGDIQAgAHshAEIDIQEgACABUa0hAELgq5QBpykAACEBQskEIQIgASACgyEBIAFQrSEBIAAgAYMhAELgq5QBpykAACEBQskEIQIgASACgyEBIAF7IQFCAyECIAEgAlGtIQFC2KuUAacpAAAhAkLJBCEDIAIgA4MhAiACUK0hAiABIAKDIQFCASECIAEgAhANIQEgACABhCEAQtirlAGnKQAAIQFCwQAhAiABIAJRrSEBQuCrlAGnKQAAIQJCiAQhAyACIANRrSECIAEgAoMhAUICIQIgASACEA0hASAAIAGEIQBC2KuUAacpAAAhAUKIBCECIAEgAlGtIQFC4KuUAacpAAAhAkLBACEDIAIgA1GtIQIgASACgyEBQgMhAiABIAIQDSEBIAAgAYQhAEL4q5QBpyAANwAAQsirlAGnKQAAIQBC+KuUAacpAAAhASAAIAGEIQBCyKuUAacgADcAAELQq5QBpykAACEAQvirlAGnKQAAIQEgACABgyEAQtCrlAGnIAA3AABCwKuUAacpAAAhAEIBIQEgACABEAchAELAq5QBpyAANwAADAALC0IAIQBCwKuUAacgADcAAAJAA0AQRkLAq5QBpykAACEAQgQhASAAIAFTrSEAIABQDQFCyKuUAacpAAAhAELQq5QBpykAACEBIAAgAYUhAELAq5QBpykAACEBIAEQtgEhASAAIAGDIQAgAFBFBEBCAiEABULQq5QBpykAACEAQsCrlAGnKQAAIQEgACABEA4hAEIBIQEgACABgyEAC0LAq5QBpykAACEBQtQDIQIgASACEAchASAAIAEQSULAq5QBpykAACEAQgEhASAAIAEQByEAQsCrlAGnIAA3AAAMAAsLQgAhAELAq5QBpyAANwAAAkADQBBGQsCrlAGnKQAAIQBCAyEBIAAgAVOtIQAgAFANAUK4q5QBpykAACEAQsCrlAGnKQAAIQEgARC2ASEBIAAgAVGtIQBCwKuUAacpAAAhAULYAyECIAEgAhAHIQEgACABEElCwKuUAacpAAAhAEIBIQEgACABEAchAELAq5QBpyAANwAADAALC0IAIQBCwKuUAacgADcAAAJAA0AQRkLAq5QBpykAACEAQgchASAAIAFTrSEAIABQDQFCsKuUAacpAAAhACAAeyEAQsCrlAGnKQAAIQFCASECIAEgAhAHIQEgACABUa0hAELAq5QBpykAACEBQtsDIQIgASACEAchASAAIAEQSULAq5QBpykAACEAQgEhASAAIAEQByEAQsCrlAGnIAA3AAAMAAsLCysBAX5CgKyUAacgADcAAELcrZMBIQBCgKyUAacpAAAhASAAIAEQTiEAIAAL4gEBAX5CiKyUAacgADcAAEIAIQBCwKuUAacgADcAABB2AkADQBBGQsCrlAGnKQAAIQBCiKyUAacpAAAhASAAIAFTrSEAIABQDQFCwKuUAacpAAAhACAAEIwCIQAgABBxQsCrlAGnKQAAIQBCwgMhASAAIAEQByEAIAAQSCEAQpCslAGnIAA3AABCkKyUAacpAAAhAEICIQEgACABUa0hACAAUEUEQBCCAQVCkKyUAacpAAAhACAAEIEBC0LAq5QBpykAACEAQgEhASAAIAEQByEAQsCrlAGnIAA3AAAMAAsLEHgL9gEBAX5CmKyUAacgADcAAEIAIQBCoKyUAacgADcAAEIAIQBCwKuUAacgADcAABB3AkADQBBGQsCrlAGnKQAAIQBCGSEBIAAgAVOtIQAgAFANAULAq5QBpykAACEAQsIDIQEgACABEAchACAAEEghAEKYrJQBpykAACEBIAAgAVGtIQAgAFBFBEBCwKuUAacpAAAhACAAEIwCIQAgABB/QqCslAGnKQAAIQBCASEBIAAgARAHIQBCoKyUAacgADcAAAtCwKuUAacpAAAhAEIBIQEgACABEAchAELAq5QBpyAANwAADAALCxB5QqCslAGnKQAAIQAgAAuJCQEDfhCJAhCLAkKor5MBIQAgABB6QruvkwEhACAAEHFCEiEAIAAQjQJCvoOTASEAQsKvkwEhASAAIAEQgwFC9q+TASEAIAAQcRCCAUKJo5MBIQAgABBxEIIBEHhC/K+TASEAIAAQekLP6pIBIQAgABB6QouwkwEhACAAEHFCICEAIAAQjQJClrCTASEAIAAQcUIBIQAgABCOAiEAQqislAGnIAA3AABCovSSASEAIAAQcUICIQAgABCOAiEAQrCslAGnIAA3AABCq+uSASEAQqislAGnKQAAIQEgAVBFBEBCuuuSASEBBUKwrJQBpykAACEBIAFQRQRAQrnqkgEhAQVCprCTASEBCwsgACABEIMBQr6DkwEhAEKwsJMBIQEgACABEIMBEHhCiLGTASEAIAAQe0IAIQBCwKuUAacgADcAAAJAA0AQRkLAq5QBpykAACEAQgwhASAAIAFTrSEAIABQDQFCwKuUAacpAAAhAEIAIQEgARC4ASEBIAAgARAHIQBCDCEBIAAgARAMIQAgABCwASEAQrislAGnIAA3AABCuKyUAacpAAAhACAAELEBIQBCACEBIAEQuAEhASAAIAEQtwEhAELArJQBpyAANwAAEHZCmbGTASEAQsCrlAGnKQAAIQFCASECIAEgAhAHIQEgACABEIQBQvXwkgEhAEK4rJQBpykAACEBIAEQqwEhASAAIAEQgwFCpbGTASEAQsCslAGnKQAAIQEgACABEIQBQtKHkwEhAELAq5QBpykAACEBQgwhAiABIAIQCiEBQsCslAGnKQAAIQIgASACEAchASAAIAEQhAEQeELAq5QBpykAACEAQgEhASAAIAEQByEAQsCrlAGnIAA3AAAMAAsLEHlCtLGTASEAIAAQcRCCAUKy6pIBIQBCw7GTASEBIAAgARCDARB4QoKykwEhACAAEHpCkrKTASEAQgIhASABELEBIQFCACECIAIQuAEhAiABIAIQCCEBQgwhAiABIAIQDCEBIAEQtgEhAULIESECIAEgAoMhAUIAIQIgASACUq0hASAAIAEQhQFCp7KTASEAIAAQcUICIQAgABCxASEAIAAQsgEhAEICIQEgARCxASEBIAEQswEhASAAIAGEIQBCMCEBIAAgAYMhACAAEMwBQsKykwEhACAAEHpC7euSASEAQgIhASABELEBIQFCACECIAIQuAEhAiABIAIQCCEBQgwhAiABIAIQDCEBIAEQtgEhAULLESECIAEgAoMhAUIAIQIgASACUq0hASAAIAEQhQFC5MCSASEAQgIhASABELEBIQFCASECIAIQsQEhAiABIAIQCCEBQgwhAiABIAIQDCEBIAEQtgEhAULLESECIAEgAoMhAUIAIQIgASACUq0hASAAIAEQhQFC/sCSASEAQgIhASABELEBIQFCBSECIAIQsQEhAiABIAIQCCEBQgwhAiABIAIQDCEBIAEQtgEhAULLESECIAEgAoMhAUIAIQIgASACUq0hASAAIAEQhQEQeELPspMBIQBC3bKTASEBIAAgARCDARB4C0UBAX5CBSEBIAAgARAKIQBCyKyUAacgADcAAEKHtdSjwrMEIQBCyKyUAacpAAAhASAAIAEQDiEAQh8hASAAIAGDIQAgAAtDAQF+QgQhASAAIAEQCiEAQsislAGnIAA3AABC2KDIozYhAELIrJQBpykAACEBIAAgARAOIQBCDyEBIAAgAYMhACAAC4UMAQd+QpyzkwEhACAAEHtCACEAQtCslAGnIAA3AAACQANAEEZC0KyUAacpAAAhACAAEJECIQBC4wAhASABEEohASAAIAFSrSEAIABQDQFC0KyUAacpAAAhAEIBIQEgACABEAchAELQrJQBpyAANwAAQtCslAGnKQAAIQBCCSEBIAAgAVOtIQAgABAXDAALC0IAIQBC2KyUAacgADcAAELQrJQBpykAACEAIAAQkAIhAELgrJQBpyAANwAAQgEhAELorJQBpyAANwAAQgAhAELwrJQBpyAANwAAQqCdlAGnKQAAIQBCkJ2UAacpAAAhASAAIAEQCCEAQvislAGnIAA3AAACQANAEEZC8KyUAacpAAAhAEIFIQEgACABU60hACAAUA0BQvCslAGnKQAAIQBCBSEBIAAgARAKIQBChAIhASAAIAEQByEAQoCtlAGnIAA3AABC0KyUAacpAAAhACAAEJECIQBCgK2UAacpAAAhASAAIAEQSULYrJQBpykAACEAQoCtlAGnKQAAIQFCASECIAEgAhAHIQEgACABEElC4KyUAacpAAAhAEKArZQBpykAACEBQgIhAiABIAIQByEBIAAgARBJQuislAGnKQAAIQBCgK2UAacpAAAhAUIDIQIgASACEAchASAAIAEQSRB3QtCslAGnKQAAIQAgABCRAiEAIAAQqwEhACAAEH8QfULkACEAIAAQSiEAQuislAGnKQAAIQEgACABEAohAELYrJQBpykAACEBIAAgARAHIQBC6KyUAacpAAAhAUIAIQJC4QAhAyADEEohAyACIAMQCCECQuIAIQMgAxBKIQNCACEEQrDMCyEFIAQgBRAHIQQgACABIAIgAyAEEAMhACAAEGwQfhB9QuQAIQAgABBKIQBC6KyUAacpAAAhASAAIAEQCiEAQuCslAGnKQAAIQEgACABEAchAELorJQBpykAACEBQgAhAkLhACEDIAMQSiEDIAIgAxAIIQJC4gAhAyADEEohA0IAIQRCsMwLIQUgBCAFEAchBCAAIAEgAiADIAQQAyEAIAAQbBB+EHlC8KyUAacpAAAhAEIBIQEgACABEAchAELwrJQBpyAANwAAQvCslAGnKQAAIQBCBSEBIAAgAVOtIQAgAFBFBEBC4KyUAacpAAAhAELYrJQBpykAACEBIAAgARAIIQBCiK2UAacgADcAAELYrJQBpykAACEAQvgAIQEgACABEAohAELYrJQBpyAANwAAQuislAGnKQAAIQBC+AAhASAAIAEQCiEAQuislAGnIAA3AABC+KyUAacpAAAhAELorJQBpykAACEBQtiKhg8hAiAAIAEgAhATIQBC4QAhASABEEohAULorJQBpykAACECQuIAIQMgAxBKIQMgASACIAMQEyEBIAAgARAHIQBC+KyUAacpAAAhAULorJQBpykAACECQtiKhg8hAyABIAIgAxAUIQFC2IqGDyECQuIAIQMgAxBKIQNC4QAhBCAEEEohBELorJQBpykAACEFQuIAIQYgBhBKIQYgBCAFIAYQFCEEIAMgBBAIIQNC4gAhBCAEEEohBCABIAIgAyAEEBEhASABUK0hASAAIAEQByEAQuQAIQEgARBKIQFC6KyUAacpAAAhAiABIAIQCiEBIAAgARAIIQBCkK2UAacgADcAAELYrJQBpykAACEAQoitlAGnKQAAIQFC0KyUAacpAAAhAiACEJACIQIgASACEAohASAAIAEQByEAQuCslAGnIAA3AAACQANAEEZCkK2UAacpAAAhAELgrJQBpykAACEBIAAgAVmtIQAgAFANAULgrJQBpykAACEAQtislAGnIAA3AABC0KyUAacpAAAhAEIBIQEgACABEAchAEIJIQEgACABEAwhAELQrJQBpyAANwAAQtislAGnKQAAIQBCiK2UAacpAAAhAULQrJQBpykAACECIAIQkAIhAiABIAIQCiEBIAAgARAHIQBC4KyUAacgADcAAAwACwtC2KyUAacpAAAhAEKQrZQBpykAACEBIAAgAVetIQAgABAXCwwACwsQeQtRAQJ+QoCgsI29CiEBIAAgARAMIQBCmK2UAacgADcAAEKYrZQBpykAACEAQoCgsI29CiEBQpitlAGnKQAAIQIgASACEAghASAAIAEQSyEAIAALwgoBA35CoK2UAacgADcAABB2QgAhAEKorZQBpyAANwAAAkADQBBGQqitlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAUKorZQBpykAACEAIAAQqwEhACAAEHpCqK2UAacpAAAhACAAUK0hACAAUEUEQEIKIQAFQqitlAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBCISEABUKorZQBpykAACEAQgIhASAAIAFRrSEAIABQRQRAQqoCIQAFQqitlAGnKQAAIQBCAyEBIAAgAVGtIQAgAFBFBEBCpQEhAAVCqK2UAacpAAAhAEIEIQEgACABUa0hACAAUEUEQELfACEABUKorZQBpykAACEAQgUhASAAIAFRrSEAIABQRQRAQuUCIQAFQsgBIQALCwsLCwtCsK2UAacgADcAAEKis5MBIQAgABBxQqitlAGnKQAAIQAgABC0ASEAQrCtlAGnKQAAIQFCtAEhAiABIAIQByEBQoCU69wDIQIgASACEAohASAAIAEQCCEAIAAQkwIhAEKAvMGWCyEBIAAgARCGAUKps5MBIQAgABBxQrSzkwEhAEKorZQBpykAACEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQBCPCEBIAAgARAKIQBCByEBIAAgARCGAUK8s5MBIQAgABBxEIIBQsuzkwEhAEKorZQBpykAACEBIAEQsQEhAUIAIQIgAhC4ASECIAEgAhAIIQFCAyECIAEgAhAMIQFCuK2UAacgATcAAEK4rZQBpykAACEBIAFQrSEBIAFQRQRAQjwhAQVCuK2UAacpAAAhAUIBIQIgASACUa0hASABUEUEQEIeIQEFQg8hAQsLIAAgARCEAUKgrZQBpykAACEAIABQRQRAQqitlAGnKQAAIQBCASEBIAAgAVGtIQBCqK2UAacpAAAhAUIFIQIgASACUa0hASAAIAGEIQBCwK2UAacgADcAAELps5MBIQBCqK2UAacpAAAhASABELEBIQFCAiECIAEgAhAMIQFCwK2UAacpAAAhAiABIAJRrSEBQqitlAGnKQAAIQJCBSEDIAIgAxDzASECQgIhAyACIAMQDCECQsCtlAGnKQAAIQMgAiADUa0hAiABIAIQByEBQg8hAiABIAIQCiEBIAAgARCEAULys5MBIQBCqK2UAacpAAAhASABELQBIQFCgMivoCUhAiABIAIQCyEBQgMhAiABIAIQDCEBQom0kwEhAkKorZQBpykAACEDIAIgAxAHIQIgAhAYIQJCMCEDIAIgAxAIIQIgASACUa0hAUIPIQIgASACEAohASAAIAEQhAFCASEAIAAQtAEhAEIAIQEgARC0ASEBIAAgARAIIQAgABCTAiEAQsitlAGnIAA3AABC1QAhACAAEEohAEKorZQBpykAACEBIAEQtgEhASAAIAGDIQAgAFBFBEBCgJDYxp4FIQBCyK2UAacpAAAhASAAIAEQCCEAQsitlAGnIAA3AAALQpG0kwEhACAAEHFCqK2UAacpAAAhACAAELYBIQBC1gAhASABEEohASAAIAGDIQAgAFBFBEAQggEFQsitlAGnKQAAIQBCgLzBlgshASAAIAEQhgELQp20kwEhACAAEHFCqK2UAacpAAAhAEIBIQEgACABUa0hAELTACEBIAEQSiEBQgAhAiABIAJSrSEBIAAgAYMhACAAUEUEQELIrZQBpykAACEAQoDeoMsFIQEgACABEIYBBRCCAQsLEHhCqK2UAacpAAAhAEIBIQEgACABEAchAEKorZQBpyAANwAADAALCxB4C1cBAn5CurSTASEAIAAQcUIAIQAgABCUAkLOtJMBIQAgABBxQgEhACAAELQBIQBCACEBIAEQtAEhASAAIAEQCCEAIAAQkwIhAEKAvMGWCyEBIAAgARCGAQuLDgEFfkLktJMBIQAgABB7QgAhAELQrZQBpyAANwAAAkADQBBGQtCtlAGnKQAAIQBCDCEBIAAgAVOtIQAgAFANAULQrZQBpykAACEAIAAQsAEhACAAELEBIQBCAiEBIAAgARAKIQBC0K2UAacpAAAhASAAIAEQCCEAQgwhASAAIAEQDCEAQtitlAGnIAA3AABC2K2UAacpAAAhAELQrZQBpykAACEBIAAgARAIIQBCBiEBIAAgARAMIQAgAFCtIQAgAFBFBEBC2K2UAacpAAAhAEIJIQEgACABEAchAEIMIQEgACABEAwhAAVC2K2UAacpAAAhAAsgABCAAULQrZQBpykAACEAQgEhASAAIAEQByEAQtCtlAGnIAA3AAAMAAsLEHlC67STASEAIAAQe0IAIQBC0K2UAacgADcAAAJAA0AQRkLQrZQBpykAACEAQgwhASAAIAFTrSEAIABQDQEQd0IAIQBC4K2UAacgADcAAAJAA0AQRkLgrZQBpykAACEAQgwhASAAIAFTrSEAIABQDQFC4K2UAacpAAAhAELQrZQBpykAACEBIAAgAVKtIQBC0K2UAacpAAAhAUIDIQIgASACEAwhAUICIQIgASACUa0hAULgrZQBpykAACECQgMhAyACIAMQDCECQgIhAyACIANRrSECIAEgAoMhAULQrZQBpykAACECQgMhAyACIAMQDCECQuCtlAGnKQAAIQNCAyEEIAMgBBAMIQMgAiADEAchAkIBIQMgAiADUa0hAkLgrZQBpykAACEDQtCtlAGnKQAAIQQgAyAEEAghA0IMIQQgAyAEEAwhA0IBIQQgAyAEUq0hAyACIAODIQJC4K2UAacpAAAhA0LQrZQBpykAACEEIAMgBBAIIQNCDCEEIAMgBBAMIQNCCyEEIAMgBFKtIQMgAiADgyECIAEgAoQhASAAIAGDIQAgAFBFBEBC4K2UAacpAAAhACAAEIABC0LgrZQBpykAACEAQgEhASAAIAEQByEAQuCtlAGnIAA3AAAMAAsLEHlC0K2UAacpAAAhAEIBIQEgACABEAchAELQrZQBpyAANwAADAALCxB5Qvm0kwEhACAAEHtCACEAQtCtlAGnIAA3AAACQANAEEZC0K2UAacpAAAhAEIMIQEgACABU60hACAAUA0BQtCtlAGnKQAAIQBCACEBIAEQuAEhASAAIAEQByEAQgwhASAAIAEQDCEAQuitlAGnIAA3AABC0K2UAacpAAAhAEIBIQEgACABEAchAELgrZQBpyAANwAAAkADQBBGQuCtlAGnKQAAIQBCDCEBIAAgAVOtIQAgAFANAULgrZQBpykAACEAQgAhASABELgBIQEgACABEAchAEIMIQEgACABEAwhAELwrZQBpyAANwAAQuitlAGnKQAAIQAgABCwASEAQvCtlAGnKQAAIQEgARCwASEBIAAgAVKtIQBC6K2UAacpAAAhASABELABIQEgARCxASEBQvCtlAGnKQAAIQIgASACUa0hASAAIAGDIQBC8K2UAacpAAAhASABELABIQEgARCxASEBQuitlAGnKQAAIQIgASACUa0hASAAIAGDIQAgAFBFBEAQdkLa8JIBIQAgABB7QtCtlAGnKQAAIQBCASEBIAAgARAHIQAgABCAAULgrZQBpykAACEAQgEhASAAIAEQByEAIAAQgAEQeUKLtZMBIQAgABB7QuitlAGnKQAAIQAgABCwASEAIAAQqwEhACAAEH9C8K2UAacpAAAhACAAELABIQAgABCrASEAIAAQfxB5Qsr1kgEhAEKRtZMBIQEgACABEIMBEHgLQuCtlAGnKQAAIQBCASEBIAAgARAHIQBC4K2UAacgADcAAAwACwtC0K2UAacpAAAhAEIBIQEgACABEAchAELQrZQBpyAANwAADAALCxB5Qpq1kwEhACAAEHpCACEAQtCtlAGnIAA3AAACQANAEEZC0K2UAacpAAAhAEIEIQEgACABU60hACAAUA0BQrCZlAGnKQAAIQAgAFBFBEBCqLWTASEABUK1tZMBIQALQtCtlAGnKQAAIQEgACABEE4hACAAEHpC5IeTASEAQr61kwEhAULQrZQBpykAACECIAEgAhAHIQEgARAYIQFCMCECIAEgAhAIIQFCACECIAIQuAEhAiABIAIQByEBQgwhAiABIAIQDCEBIAEQsgEhASABeyEBIAAgARCEAULDtZMBIQBCz7WTASEBQtCtlAGnKQAAIQIgASACEAchASABEBghAUIwIQIgASACEAghAUIAIQIgAhC4ASECIAEgAhAHIQFCDCECIAEgAhAMIQEgARCyASEBIAF7IQEgACABEIQBEHhC0K2UAacpAAAhAEIBIQEgACABEAchAELQrZQBpyAANwAADAALCxB4C+AKAQR+QtS1kwEhACAAEHpCASEAIAAQsQEhAEIBIQEgACABEAghAEIMIQEgACABEAwhACAAELIBIQBC/AAhASAAIAGDIQBCACEBIAAgAVKtIQBC+K2UAacgADcAAEIBIQAgABCxASEAQgEhASAAIAEQByEAQgwhASAAIAEQDCEAIAAQsgEhAEL8ACEBIAAgAYMhAEIAIQEgACABUq0hAEKArpQBpyAANwAAQt+1kwEhAELptZMBIQFC+K2UAacpAAAhAkICIQMgAiADEAohAkKArpQBpykAACEDIAIgAxAHIQIgASACEE4hASAAIAEQgwFCjLaTASEAIAAQe0L4rZQBpykAACEAQoCulAGnKQAAIQEgACABhCEAIABQrSEAIABQRQRAQgEhACAAELEBIQBCACEBIAEQuAEhASAAIAEQCCEAIAAQzgEhACAAUEUEQEKhtpMBIQAgABB/C0IBIQAgABCxASEAIAAQsgEhAEL8ACEBIAAgAYMhACAAUEUEQEK5tpMBIQAgABB/C0IAIQBCiK6UAacgADcAAEICIQBCkK6UAacgADcAAAJAA0AQRkKQrpQBpykAACEAQgchASAAIAFTrSEAIABQDQFCiK6UAacpAAAhAEKQrpQBpykAACEBIAEQsQEhAUIBIQIgAhCxASECIAEgAhAIIQEgARDOASEBIAAgAYQhAEKIrpQBpyAANwAAQpCulAGnKQAAIQBCASEBIAAgARAHIQBCkK6UAacgADcAAAwACwtCiK6UAacpAAAhACAAUEUEQELKtpMBIQAgABB/CwsQeUK+g5MBIQBC47aTASEBIAAgARCDARB4QqC3kwEhACAAEHpCACEAQpiulAGnIAA3AABCACEAQpCulAGnIAA3AAACQANAEEZCkK6UAacpAAAhAEIHIQEgACABU60hACAAUA0BQgAhAEKgrpQBpyAANwAAQgAhAEKorpQBpyAANwAAAkADQBBGQqiulAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAUKQrpQBpykAACEAIAAQtAEhAEKA2I7h7wAhASAAIAEQDCEAQrCulAGnIAA3AABCqK6UAacpAAAhACAAELQBIQBCgNiO4e8AIQEgACABEAwhAEK4rpQBpyAANwAAQriulAGnKQAAIQBCsK6UAacpAAAhASAAIAFVrSEAIABQRQRAQqCulAGnKQAAIQBCASEBIAAgARAHIQBCoK6UAacgADcAAAtCuK6UAacpAAAhAEKwrpQBpykAACEBIAAgAVGtIQBCqK6UAacpAAAhAUKQrpQBpykAACECIAEgAlKtIQEgACABgyEAIABQRQRAQgEhAEKYrpQBpyAANwAAC0KorpQBpykAACEAQgEhASAAIAEQByEAQqiulAGnIAA3AAAMAAsLQpCulAGnKQAAIQBCoK6UAacpAAAhAUKuAyECIAEgAhAHIQEgACABEElCkK6UAacpAAAhAEIBIQEgACABEAchAEKQrpQBpyAANwAADAALC0Ky6pIBIQBCmK6UAacpAAAhASABUEUEQEKot5MBIQEFQre3kwEhAQsgACABEIMBQpiulAGnKQAAIQAgAFCtIQAgAFBFBEBCzLeTASEAIAAQekIAIQBCkK6UAacgADcAAAJAA0AQRkKQrpQBpykAACEAQgchASAAIAFTrSEAIABQDQFC0reTASEAQpCulAGnKQAAIQEgACABEE4hAEKQrpQBpykAACEBQq4DIQIgASACEAchASABEEghASABEKsBIQEgACABEIMBQpCulAGnKQAAIQBCASEBIAAgARAHIQBCkK6UAacgADcAAAwACwsQeAsQeAuRDgEDfkL9t5MBIQAgABB6QgAhAELArpQBpyAANwAAAkADQBBGQsCulAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAULArpQBpykAACEAQgwhASAAIAEQCiEAQqwCIQEgACABEAchAELIrpQBpyAANwAAQgAhAELQrpQBpyAANwAAAkADQBBGQtCulAGnKQAAIQBCBCEBIAAgAVOtIQAgAFANAULIrpQBpykAACEAQtCulAGnKQAAIQEgACABEAchAELYrpQBpyAANwAAQtiulAGnKQAAIQAgABBIIQBC4K6UAacgADcAAELYrpQBpykAACEAQgQhASAAIAEQByEAIAAQSCEAQuiulAGnIAA3AABC2K6UAacpAAAhAEIIIQEgACABEAchACAAEEghAELwrpQBpyAANwAAQuCulAGnKQAAIQAgAFCtIQBC6K6UAacpAAAhASABUK0hASAAIAEQByEAQvCulAGnKQAAIQEgAVCtIQEgACABEAchAEICIQEgACABWa0hACAAUEUEQEIAIQBC2K6UAacpAAAhASAAIAEQSUIAIQBC2K6UAacpAAAhAUIEIQIgASACEAchASAAIAEQSUIAIQBC2K6UAacpAAAhAUIIIQIgASACEAchASAAIAEQSQVC4K6UAacpAAAhAELorpQBpykAACEBIAAgARBLIQBC8K6UAacpAAAhASAAIAEQSyEAQviulAGnIAA3AABC4K6UAacpAAAhAEL4rpQBpykAACEBIAAgARAIIQBC2K6UAacpAAAhASAAIAEQSULorpQBpykAACEAQviulAGnKQAAIQEgACABEAghAELYrpQBpykAACEBQgQhAiABIAIQByEBIAAgARBJQvCulAGnKQAAIQBC+K6UAacpAAAhASAAIAEQCCEAQtiulAGnKQAAIQFCCCECIAEgAhAHIQEgACABEEkLQtCulAGnKQAAIQBCASEBIAAgARAHIQBC0K6UAacgADcAAAwACwtCACEAQtCulAGnIAA3AAACQANAEEZC0K6UAacpAAAhAEIFIQEgACABU60hACAAUA0BQoi4kwEhAELQrpQBpykAACEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQBCgK+UAacgADcAAEKOuJMBIQBC0K6UAacpAAAhASAAIAEQByEAIAAQGCEAQjAhASAAIAEQCCEAQoivlAGnIAA3AABCyK6UAacpAAAhAEKAr5QBpykAACEBIAAgARAHIQBCkK+UAacgADcAAELIrpQBpykAACEAQoivlAGnKQAAIQEgACABEAchAEKYr5QBpyAANwAAQpCvlAGnKQAAIQAgABBIIQBC4K6UAacgADcAAEKYr5QBpykAACEAIAAQSCEAQuiulAGnIAA3AABC4K6UAacpAAAhAEIAIQEgACABUq0hAELorpQBpykAACEBQgAhAiABIAJSrSEBIAAgAYMhACAAUEUEQEKAr5QBpykAACEAIAAQsgEhAEL/ACEBIAAgAYMhAEIAIQEgACABUq0hAEKgr5QBpyAANwAAQoivlAGnKQAAIQAgABCyASEAQv8AIQEgACABgyEAQgAhASAAIAFSrSEAQqivlAGnIAA3AABCoK+UAacpAAAhAEKor5QBpykAACEBIAAgAYQhACAAUK0hACAAUEUEQELgrpQBpykAACEAQuiulAGnKQAAIQEgACABUa0hACAAUEUEQEIAIQAFQuCulAGnKQAAIQBC6K6UAacpAAAhASAAIAEQSyEAC0Kwr5QBpyAANwAAQrCvlAGnKQAAIQBCkK+UAacpAAAhASAAIAEQSUKwr5QBpykAACEAQpivlAGnKQAAIQEgACABEEkFQqCvlAGnKQAAIQBCqK+UAacpAAAhASAAIAFSrSEAIABQRQRAQqCvlAGnKQAAIQAgAFBFBEBC6K6UAacpAAAhAELgrpQBpykAACEBIAAgAVWtIQBC4K6UAacpAAAhASAAIAEQCiEAQpivlAGnKQAAIQEgACABEEkFQuCulAGnKQAAIQBC6K6UAacpAAAhASAAIAFVrSEAQuiulAGnKQAAIQEgACABEAohAEKQr5QBpykAACEBIAAgARBJCwsLC0LQrpQBpykAACEAQgEhASAAIAEQByEAQtCulAGnIAA3AAAMAAsLQsCulAGnKQAAIQAgABCrASEAIAAQe0IAIQBC0K6UAacgADcAAAJAA0AQRkLQrpQBpykAACEAQgwhASAAIAFTrSEAIABQDQFCyK6UAacpAAAhAELQrpQBpykAACEBIAAgARAHIQAgABBIIQAgABCAAULQrpQBpykAACEAQgEhASAAIAEQByEAQtCulAGnIAA3AAAMAAsLEHlCwK6UAacpAAAhAEIBIQEgACABEAchAELArpQBpyAANwAADAALCxB4C9wGAQN+EJICEJUCEJYCEJcCEJgCQpS4kwEhACAAEHpCoJ2UAacpAAAhAEKQnZQBpykAACEBIAAgARAIIQBCgKMFIQEgACABEAshAEK4r5QBpyAANwAAQrivlAGnKQAAIQBC6AIhASAAIAEQCyEAQsCvlAGnIAA3AABCuK+UAacpAAAhAELoAiEBIAAgARAMIQBCHiEBIAAgARALIQBCwK+UAacpAAAhASAAIAEQByEAQsivlAGnIAA3AABCoIyTASEAQsCvlAGnKQAAIQFCASECIAEgAhAHIQEgACABEIQBQqq4kwEhAELAr5QBpykAACEBQgwhAiABIAIQDCEBQgEhAiABIAIQByEBIAAgARCEAUKxuJMBIQBCyK+UAacpAAAhAUIMIQIgASACEAwhAUIBIQIgASACEAchASAAIAEQhAFCubiTASEAQqCdlAGnKQAAIQFCkJ2UAacpAAAhAiABIAIQCCEBQsCXDSECIAEgAhALIQFCDCECIAEgAhAMIQFCyK+UAacpAAAhAiABIAIQByEBQgwhAiABIAIQDCEBQgEhAiABIAIQByEBIAAgARCEAUK/uJMBIQBCzLiTASEBIAAgARCDAUK+g5MBIQBC7biTASEBIAAgARCDARB4QqK5kwEhACAAEHpCrrmTASEAQpYBIQEgACABEIQBQry5kwEhAEIMIQEgACABEIQBQtO5kwEhAEKQASEBIAAgARCEAULquZMBIQBCBiEBIAAgARCEAUL9uZMBIQBCkLqTASEBIAAgARCDAUKy6pIBIQBClbqTASEBIAAgARCDARB4Qri6kwEhAELFupMBIQEgACABEIMBQre7kwEhAELNu5MBIQEgACABEIMBQom8kwEhAEKYvJMBIQEgACABEIMBQoG9kwEhACAAEHpCkb2TASEAQpu9kwEhASAAIAEQgwFC3IqTASEAQgMhASAAIAEQhAFCor2TASEAQgwhASAAIAEQhAFC3PWSASEAQgkhASAAIAEQhAFCsr2TASEAQgwhASAAIAEQhAFCxb2TASEAQta9kwEhASAAIAEQgwFC+b2TASEAQou+kwEhASAAIAEQgwFClL6TASEAQp6+kwEhASAAIAEQgwFCwv6SASEAQqO+kwEhASAAIAEQgwEQeAsNAQF+QuK+kwEhACAACw0BAX5CgMuTASEAIAALKgEBfkK+ASEBIAAgARAHIQAgABBIIQBCgNiO4e8AIQEgACABEAshACAAC+QLAQV+QtjLkwEhACAAEHpC5cuTASEAIAAQekLiipMBIQBC8MuTASEBQgAhAiACELgBIQIgASACEE4hASAAIAEQgwFCvoOTASEAQrDNkwEhASAAIAEQgwFC/M2TASEAIAAQekIAIQBC0K+UAacgADcAAAJAA0AQRkLQr5QBpykAACEAQgchASAAIAFTrSEAIABQDQFC0K+UAacpAAAhACAAEKsBIQBCi86TASEBQrzOkwEhAkIAIQMgAxC4ASEDQgchBCADIAQQCiEDQtCvlAGnKQAAIQQgAyAEEAchAyACIAMQByECIAIQGCECQjAhAyACIAMQCCECIAEgAhBOIQEgACABEIMBQtCvlAGnKQAAIQBCASEBIAAgARAHIQBC0K+UAacgADcAAAwACwsQeBB4QpHPkwEhACAAEHpCvoOTASEAQpfPkwEhASAAIAEQgwFCh9CTASEAIAAQekIAIQBC0K+UAacgADcAAAJAA0AQRkLQr5QBpykAACEAQgchASAAIAFTrSEAIABQDQFC0K+UAacpAAAhACAAEKsBIQAgABB6QtCvlAGnKQAAIQAgABCcAiEAQgEhASABELEBIQEgACABELcBIQBC2K+UAacgADcAAEKN9JIBIQBC2K+UAacpAAAhASAAIAEQhAFCj9CTASEAQtCvlAGnKQAAIQFCDCECIAEgAhAKIQFC2K+UAacpAAAhAkIBIQMgAiADEAghAiABIAIQByEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQBC4K+UAacgADcAAELk0JMBIQAgABBxQuCvlAGnKQAAIQAgAFBFBEBC4K+UAacpAAAhACAAEIABBRCCAQtCACEAQuivlAGnIAA3AABCACEAQvCvlAGnIAA3AAACQANAEEZC8K+UAacpAAAhAEIHIQEgACABU60hACAAUA0BQvCvlAGnKQAAIQBC0K+UAacpAAAhASAAIAFSrSEAQvCvlAGnKQAAIQFC8NCTASECQtCvlAGnKQAAIQMgAiADEAchAiACEBghAkIwIQMgAiADEAghAiABIAJSrSEBIAAgAYMhAELwr5QBpykAACEBIAEQnAIhAUIBIQIgAhCxASECIAEgAhC3ASEBQuCvlAGnKQAAIQIgASACUa0hASAAIAGDIQAgAFBFBEBC6K+UAacpAAAhAELwr5QBpykAACEBIAEQtgEhASAAIAGEIQBC6K+UAacgADcAAAtC8K+UAacpAAAhAEIBIQEgACABEAchAELwr5QBpyAANwAADAALC0L40JMBIQAgABBxQuivlAGnKQAAIQAgABDMAUKy6pIBIQBC4K+UAacpAAAhASABUK0hASABUEUEQEKB0ZMBIQEFQuivlAGnKQAAIQEgAVBFBEBCjNGTASEBBUKX0ZMBIQELCyAAIAEQgwEQeELQr5QBpykAACEAQgEhASAAIAEQByEAQtCvlAGnIAA3AAAMAAsLEHgQeEKk0ZMBIQAgABB6QgAhAELQr5QBpyAANwAAAkADQBBGQtCvlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAULQr5QBpykAACEAIAAQqwEhAELQr5QBpykAACEBIAEQsQEhAUKx0ZMBIQJC0K+UAacpAAAhAyACIAMQByECIAIQGCECQjAhAyACIAMQCCECIAEgAlGtIQFC0K+UAacpAAAhAiACELQBIQJCgNiO4e8AIQMgAiADEAwhAkKAlOvcAyEDIAIgAxALIQJC+K+UAacgAjcAAEL4r5QBpykAACECQrnRkwEhA0LQr5QBpykAACEEIAMgBBAHIQMgAxAYIQNCMCEEIAMgBBAIIQMgAiADWa0hAiABIAKDIQFC+K+UAacpAAAhAkLB0ZMBIQNC0K+UAacpAAAhBCADIAQQByEDIAMQGCEDQjAhBCADIAQQCCEDIAIgA1OtIQIgASACgyEBIAAgARCFAULQr5QBpykAACEAQgEhASAAIAEQByEAQtCvlAGnIAA3AAAMAAsLEHgQeAvFAQEBfkKAsJQBpyAANwAAQgAhACAAELgBIQBCgLCUAacpAAAhASAAIAEQByEAQgwhASAAIAEQDCEAIAAQsAEhAEKIsJQBpyAANwAAQoiwlAGnKQAAIQAgABCxASEAQgAhASABELgBIQEgACABELcBIQBCkLCUAacgADcAAEKAsJQBpykAACEAQgwhASAAIAEQCiEAQpCwlAGnKQAAIQEgACABEAchAEKYsJQBpyAANwAAQoiwlAGnKQAAIQAgABCrASEAIAALqAYBBH5CydGTASEAIAAQehCKAkLW0ZMBIQAgABB6QvXwkgEhAEIJIQEgARCeAiEBIAAgARCDAUKN9JIBIQBCkLCUAacpAAAhASAAIAEQhAFC0oeTASEAQpiwlAGnKQAAIQEgACABEIQBQuiOkwEhABCaAiEBQpiwlAGnKQAAIQJCASEDIAIgAxAIIQIgASACEE4hASAAIAEQgwFC4oqTASEAEJsCIQEgACABEIMBQrLqkgEhAELi0ZMBIQEgACABEIMBEHhCodKTASEAIAAQekKuuZMBIQBClgEhASAAIAEQhAFCsNKTASEAIAAQekLB0pMBIQBCDCEBIAAgARCEAULK0pMBIQBCkAEhASAAIAEQhAFC1NKTASEAQgYhASAAIAEQhAEQeELd0pMBIQAgABB6Qu3SkwEhAEKQupMBIQEgACABEIMBQsrSkwEhAEKWASEBIAAgARCEAUKy6pIBIQBC+tKTASEBIAAgARCDARB4QrHTkwEhACAAEHEQggEQeBB4QsDTkwEhACAAEHtCACEAQqCwlAGnIAA3AAACQANAEEZCoLCUAacpAAAhAEIMIQEgACABU60hACAAUA0BEHZC9fCSASEAQqCwlAGnKQAAIQEgARCeAiEBIAAgARCDAUKZsZMBIQBCgLCUAacpAAAhAUIBIQIgASACEAchASAAIAEQhAFCpbGTASEAQpCwlAGnKQAAIQEgACABEIQBQtKHkwEhAEKYsJQBpykAACEBIAAgARCEAULojpMBIQAQmgIhAUKYsJQBpykAACECQgEhAyACIAMQCCECIAEgAhBOIQEgACABEIMBQuKKkwEhABCbAiEBIAAgARCDAULV05MBIQBC5dOTASEBIAAgARCDAUKY1JMBIQBCASEBIAAgARCFAUKv1JMBIQBCx9STASEBQpiwlAGnKQAAIQJCASEDIAIgAxAIIQIgASACEAchASABEBghAUIxIQIgASACUa0hASAAIAEQhQFCsuqSASEAQtjVkwEhASAAIAEQgwEQeEKgsJQBpykAACEAQgEhASAAIAEQByEAQqCwlAGnIAA3AAAMAAsLEHkLzwsBAX5CqLCUAacgATcAAEKwsJQBpyAANwAAQqiwlAGnKQAAIQAgABC0ASEAQrCwlAGnKQAAIQEgARC0ASEBIAAgARAIIQBCgKCwjb0KIQEgACABEAwhAEK4sJQBpyAANwAAQriwlAGnKQAAIQBCgNiO4e8AIQEgACABEAshAELAsJQBpyAANwAAQriwlAGnKQAAIQBCgNiO4e8AIQEgACABEAwhAELIsJQBpyAANwAAQgAhAELQsJQBpyAANwAAQsCwlAGnKQAAIQBCASEBIAAgAVGtIQAgAFBFBEBCyLCUAacpAAAhAELQsJQBpyAANwAAC0LAsJQBpykAACEAQgIhASAAIAFRrSEAIABQRQRAQsiwlAGnKQAAIQBCAiEBIAAgARAKIQBCgNiO4e8AIQEgACABEAchAELQsJQBpyAANwAAC0LAsJQBpykAACEAQgMhASAAIAFRrSEAIABQRQRAQoCIrKPPAiEAQsiwlAGnKQAAIQEgACABEAghAELQsJQBpyAANwAAC0LAsJQBpykAACEAQgQhASAAIAFRrSEAIABQRQRAQoCwncLfASEAQsiwlAGnKQAAIQFCAiECIAEgAhAKIQEgACABEAghAELQsJQBpyAANwAAC0LAsJQBpykAACEAQgUhASAAIAFRrSEAIABQRQRAQsiwlAGnKQAAIQBCBCEBIAAgARAKIQBC0LCUAacgADcAAAtCwLCUAacpAAAhAEIGIQEgACABWa0hAELAsJQBpykAACEBQgohAiABIAJTrSEBIAAgAYMhACAAUEUEQEKA8JLL3QghAEK4sJQBpykAACEBIAAgARAIIQBC0LCUAacgADcAAAtCsLCUAacpAAAhAEIGIQEgACABUa0hACAAUEUEQELAsJQBpykAACEAQgEhASAAIAFRrSEAIABQRQRAQsiwlAGnKQAAIQBCBCEBIAAgARAKIQBC0LCUAacgADcAAAtCwLCUAacpAAAhAEICIQEgACABUa0hACAAUEUEQEKA4LqEvwMhAELIsJQBpykAACEBIAAgARAIIQBC0LCUAacgADcAAAtCwLCUAacpAAAhAEIIIQEgACABUa0hACAAUEUEQELIsJQBpykAACEAQgIhASAAIAEQCiEAQoCwncLfASEBIAAgARAHIQBC0LCUAacgADcAAAtCwLCUAacpAAAhAEIJIQEgACABUa0hACAAUEUEQEKA2I7h7wAhAELIsJQBpykAACEBIAAgARAIIQBCBCEBIAAgARAKIQBC0LCUAacgADcAAAsLQrCwlAGnKQAAIQBCAiEBIAAgAVGtIQAgAFBFBEBCwLCUAacpAAAhAEIDIQEgACABUa0hAELAsJQBpykAACEBQgchAiABIAJRrSEBIAAgAYQhACAAUEUEQEKA4LqEvwMhAELIsJQBpykAACEBQgIhAiABIAIQCiEBIAAgARAIIQBC0LCUAacgADcAAAtCwLCUAacpAAAhAEICIQEgACABUa0hACAAUEUEQEKA2I7h7wAhAELIsJQBpykAACEBQgMhAiABIAIQCiEBIAAgARAHIQBC0LCUAacgADcAAAtCwLCUAacpAAAhAEIGIQEgACABUa0hACAAUEUEQEKA4LqEvwMhAELQsJQBpyAANwAACwtCsLCUAacpAAAhAEIEIQEgACABUa0hACAAUEUEQELAsJQBpykAACEAQgMhASAAIAFRrSEAQsCwlAGnKQAAIQFCByECIAEgAlGtIQEgACABhCEAIABQRQRAQoCIrKPPAiEAQsiwlAGnKQAAIQEgACABEAchAELQsJQBpyAANwAAC0LAsJQBpykAACEAQgQhASAAIAFRrSEAQsCwlAGnKQAAIQFCCCECIAEgAlGtIQEgACABhCEAIABQRQRAQoDguoS/AyEAQsiwlAGnKQAAIQFCBCECIAEgAhAKIQEgACABEAghAELQsJQBpyAANwAACwtC0LCUAacpAAAhACAAC5IKAQN+QojWkwEhACAAEHpCuMWSASEAIAAQe0Kd1pMBIQAgABB/QuDWkwEhACAAEH8QeULf7JIBIQAgABB7Qq3XkwEhACAAEH9C+deTASEAIAAQfxB5Qr6DkwEhAELV2JMBIQEgACABEIMBQrzZkwEhACAAEHpCACEAQtiwlAGnIAA3AAACQANAEEZC2LCUAacpAAAhAEIHIQEgACABU60hACAAUA0BQtiwlAGnKQAAIQAgABCrASEAIAAQekIAIQBC4LCUAacgADcAAAJAA0AQRkLgsJQBpykAACEAQgchASAAIAFTrSEAIABQDQFC2LCUAacpAAAhAELgsJQBpykAACEBIAAgAVKtIQAgAFBFBEBC4LCUAacpAAAhACAAEKsBIQAgABBxQtiwlAGnKQAAIQBC4LCUAacpAAAhASAAIAEQoAIhAEKAqNa5ByEBIAAgARCGAQtC4LCUAacpAAAhAEIBIQEgACABEAchAELgsJQBpyAANwAADAALCxB4QtiwlAGnKQAAIQBCASEBIAAgARAHIQBC2LCUAacgADcAAAwACwsQeELK2ZMBIQAgABB6QgAhAELgsJQBpyAANwAAAkADQBBGQuCwlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAUIAIQBC6LCUAacgADcAAEIAIQBC8LCUAacgADcAAEIAIQBC2LCUAacgADcAAAJAA0AQRkLYsJQBpykAACEAQgchASAAIAFTrSEAIABQDQFC2LCUAacpAAAhAELgsJQBpykAACEBIAAgAVKtIQAgAFBFBEBC2LCUAacpAAAhAEIDIQEgACABUa0hAELYsJQBpykAACEBQgQhAiABIAJRrSEBIAAgAYQhACAAUEUEQEIEIQAFQtiwlAGnKQAAIQAgABC2ASEAQtQAIQEgARBKIQEgACABgyEAIABQRQRAQgEhAAVC2LCUAacpAAAhACAAELYBIQBC1QAhASABEEohASAAIAGDIQAgAFBFBEBCACEAQgEhASAAIAEQCCEABUIBIQBC8LCUAacgADcAAEIAIQALCwtC2LCUAacpAAAhAULgsJQBpykAACECIAEgAhCgAiEBIAAgARAKIQBC6LCUAacpAAAhASAAIAEQByEAQuiwlAGnIAA3AAALQtiwlAGnKQAAIQBCASEBIAAgARAHIQBC2LCUAacgADcAAAwACwtC4LCUAacpAAAhACAAEKsBIQAgABBxQvCwlAGnKQAAIQAgAFBFBEAQggEFQuiwlAGnKQAAIQBCgKDZ5h0hASAAIAEQhgELQuCwlAGnKQAAIQBCASEBIAAgARAHIQBC4LCUAacgADcAAAwACwsQeELZ2ZMBIQAgABB6QgAhAELYsJQBpyAANwAAAkADQBBGQtiwlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAULYsJQBpykAACEAIAAQqwEhACAAEHFCASEAIAAQtAEhAEIAIQEgARC0ASEBIAAgARAIIQAgABCTAiEAQviwlAGnIAA3AABC2LCUAacpAAAhACAAELYBIQBCOiEBIAAgAYMhACAAUEUEQEL4sJQBpykAACEABUKAkNjGngUhAEL4sJQBpykAACEBIAAgARAIIQALQoC8wZYLIQEgACABEIYBQtiwlAGnKQAAIQBCASEBIAAgARAHIQBC2LCUAacgADcAAAwACwsQeELx2ZMBIQAgABBxEIIBQomjkwEhACAAEHEQggEQeAvSAgECfhCPAhCdAhCfAhChAkL62ZMBIQAgABB7QgAhAELgqJQBpyAANwAAAkADQBBGQuColAGnKQAAIQBCAyEBIAAgAVOtIQAgAFANARB2QpeHkwEhAELgqJQBpykAACEBIAEQzQEhASAAIAEQgwFC4KiUAacpAAAhACAAELgBIQBC8KiUAacgADcAAELYopQBpykAACEAQuiolAGnIAA3AABCkb+SASEAIAAQehD7ARB4EHhC4KiUAacpAAAhAEIBIQEgACABEAchAELgqJQBpyAANwAADAALCxB5Qru+kgEhACAAEFwhACAAUEUEQEK7vpIBIQAgABBcIQAgABBpIQAgAFBFBEBCu76SASEAIAAQekKy6pIBIQBCi9qTASEBIAAgARCDAULC/pIBIQBCk9qTASEBIAAgARCDAUKK25MBIQBCACEBIAAgARCFARB4CwsL1RIBA35CqduTASEAIAAQekK525MBIQAgABBxQoidlAGnKQAAIQBCgLGUAacgADcAAEKgnZQBpykAACEAQoidlAGnKQAAIQEgACABEAghAEIAIQFCiJ2UAacgATcAACAAEJQBQoCxlAGnKQAAIQBCiJ2UAacgADcAAELG25MBIQAgABBxQqCdlAGnKQAAIQBCkJ2UAacpAAAhASAAIAEQCCEAQoCjBSEBIAAgARCGAULT25MBIQAgABB7QgAhACAAELgBIQAgABCAAUIBIQAgABC4ASEAIAAQgAFCAiEAIAAQuAEhACAAEIABEHlC3tuTASEAQtCilAGnKQAAIQEgAVCtIQEgACABEIUBQqq4kwEhACAAEHpC8duTASEAQqidlAGnKQAAIQFCDCECIAEgAhAMIQFCASECIAEgAhAHIQEgACABEIQBQvzbkwEhACAAEHpCrfmSASEAQtiilAGnKQAAIQEgACABEIQBQtrwkgEhACAAEHtC2KKUAacpAAAhAEIAIQEgARC4ASEBIAAgARC3ASEAIAAQgAFC2KKUAacpAAAhAEIBIQEgARC4ASEBIAAgARC3ASEAIAAQgAFC2KKUAacpAAAhAEICIQEgARC4ASEBIAAgARC3ASEAIAAQgAEQeRB4QonckwEhACAAEHpClNyTASEAIAAQe0IAIQAgABC4ASEAQqidlAGnKQAAIQEgACABEAchAEIMIQEgACABEAwhACAAEIABQgEhACAAELgBIQBCqJ2UAacpAAAhASAAIAEQByEAQgwhASAAIAEQDCEAIAAQgAFCAiEAIAAQuAEhAEKonZQBpykAACEBIAAgARAHIQBCDCEBIAAgARAMIQAgABCAARB5QtrwkgEhACAAEHtCqJ2UAacpAAAhAEIMIQEgACABEAwhAEIBIQEgACABEAchACAAEIABQqidlAGnKQAAIQBCDCEBIAAgARAMIQBCASEBIAAgARAHIQAgABCAAUKonZQBpykAACEAQgwhASAAIAEQDCEAQgEhASAAIAEQByEAIAAQgAEQeRB4EHhCACEAQoixlAGnIAA3AAACQANAEEZCiLGUAacpAAAhAEICIQEgACABU60hACAAUA0BQoixlAGnKQAAIQAgAFBFBEBCmtyTASEABUKn3JMBIQALIAAQekIAIQBCkLGUAacgADcAAAJAA0AQRkKQsZQBpykAACEAQgkhASAAIAFTrSEAIABQDQFCkLGUAacpAAAhACAAEKsBIQAgABB6QoixlAGnKQAAIQAgAFBFBEBCkLGUAacpAAAhACAAELUBIQAFQpCxlAGnKQAAIQAgABC0ASEAC0IDIQEgACABEAohAEKAyK+gJSEBIAAgARALIQBCmLGUAacgADcAAEKTy5IBIQBCmLGUAacpAAAhAUIBIQIgASACEAchASAAIAEQhAFCrfmSASEAQpixlAGnKQAAIQFCCSECIAEgAhALIQEgACABEIQBQpGUkwEhAEKYsZQBpykAACEBQgQhAiABIAIQCyEBQgEhAiABIAIQByEBIAAgARCEAULl+pIBIQBCmLGUAacpAAAhAUIEIQIgASACEAwhAUIBIQIgASACEAchASAAIAEQhAFCstyTASEAIAAQcUKYsZQBpykAACEAQgohASAAIAEQCiEAQgMhASAAIAEQhgFCv9yTASEAIAAQcUKYsZQBpykAACEAQgEhASAAIAEQByEAQgohASAAIAEQCiEAQgMhASAAIAEQhgEQeEKQsZQBpykAACEAQgEhASAAIAEQByEAQpCxlAGnIAA3AAAMAAsLEHhCiLGUAacpAAAhAEIBIQEgACABEAchAEKIsZQBpyAANwAADAALC0LM3JMBIQAgABB6QgAhAEKQsZQBpyAANwAAAkADQBBGQpCxlAGnKQAAIQBCCSEBIAAgAVOtIQAgAFANAUKQsZQBpykAACEAIAAQqwEhACAAEHtCkLGUAacpAAAhACAAELEBIQBCACEBIAEQuAEhASAAIAEQtwEhACAAEIABQpCxlAGnKQAAIQAgABCxASEAQgEhASABELgBIQEgACABELcBIQAgABCAAUKQsZQBpykAACEAIAAQsQEhAEICIQEgARC4ASEBIAAgARC3ASEAIAAQgAEQeUKQsZQBpykAACEAQgEhASAAIAEQByEAQpCxlAGnIAA3AAAMAAsLEHhC95WTASEAIAAQekIAIQAgABC1ASEAQgEhASABELUBIQEgACABEIcCEHhC4NyTASEAIAAQe0IAIQBCkLGUAacgADcAAAJAA0AQRkKQsZQBpykAACEAQgUhASAAIAFTrSEAIABQDQFCkLGUAacpAAAhAEIFIQEgACABEAohAEKEAiEBIAAgARAHIQAgABBIIQAgABCrASEAIAAQf0KQsZQBpykAACEAQgEhASAAIAEQByEAQpCxlAGnIAA3AAAMAAsLEHlC7NyTASEAIAAQcRB2QvXckwEhACAAEHEQdkL8zZMBIQAgABBxQvvckwEhACAAEH9Ch92TASEAIAAQcUKP3ZMBIQAgABB/Qt/dkwEhACAAEHFC592TASEAIAAQf0Ki3pMBIQAgABBxQgAhACAAEIEBEHhCr96TASEAIAAQcRB2QvzNkwEhACAAEHFC+9yTASEAIAAQf0KH3ZMBIQAgABBxQrXekwEhACAAEH9C392TASEAIAAQcULn3pMBIQAgABB/QqLekwEhACAAEHFCACEAIAAQgQEQeEKB35MBIQAgABBxEHZC/M2TASEAIAAQcUKH35MBIQAgABB/QofdkwEhACAAEHFCot+TASEAIAAQf0Lf3ZMBIQAgABBxQrLgkwEhACAAEH9Cot6TASEAIAAQcUIAIQAgABCBARB4QrCZlAGnKQAAIQAgAFBFBEBC0uCTASEABULe4JMBIQALIAAQcRB2QvzNkwEhACAAEHFC6eCTASEAIAAQf0KH3ZMBIQAgABBxQvTgkwEhACAAEH9Cot6TASEAIAAQcUIAIQAgABCBARB4EHhCuMWSASEAIAAQcRB2QsThkwEhACAAEHFCzOGTASEAIAAQf0Kq4pMBIQAgABBxQrPikwEhACAAEH9CouOTASEAIAAQcUKx45MBIQAgABB/QuvkkwEhACAAEHFC8uSTASEAIAAQfxB4QrLqkgEhAEKl5ZMBIQEgACABEIMBEHgL/AEBAX5CoLGUAacgADcAAEIAIQBCqLGUAacgADcAAEIAIQBCsLGUAacgADcAAAJAA0AQRkKwsZQBpykAACEAQgwhASAAIAFTrSEAIABQDQFCsLGUAacpAAAhAEIAIQEgARC4ASEBIAAgARAHIQBCDCEBIAAgARAMIQAgABCwASEAQqCxlAGnKQAAIQEgACABUa0hACAAUEUEQEKosZQBpykAACEAQrCxlAGnKQAAIQEgARC2ASEBIAAgAYQhAEKosZQBpyAANwAAC0KwsZQBpykAACEAQgEhASAAIAEQByEAQrCxlAGnIAA3AAAMAAsLQqixlAGnKQAAIQAgAAuxAQEBfkK4sZQBpyAANwAAEHdCACEAQrCxlAGnIAA3AAACQANAEEZCsLGUAacpAAAhAEIMIQEgACABU60hACAAUA0BQrixlAGnKQAAIQBCsLGUAacpAAAhASABELYBIQEgACABgyEAIABQRQRAQrCxlAGnKQAAIQBCASEBIAAgARAHIQAgABCAAQtCsLGUAacpAAAhAEIBIQEgACABEAchAEKwsZQBpyAANwAADAALCxB5C34BAX5CwLGUAacgADcAAELAsZQBpykAACEAIAAQtgEhAELUACEBIAEQSiEBIAAgAYMhACAAUEUEQELkh5MBIQAFQsCxlAGnKQAAIQAgABC2ASEAQtUAIQEgARBKIQEgACABgyEAIABQRQRAQuyHkwEhAAVCovSSASEACwsgAAuRDAEGfkL55ZMBIQAgABB6QgAhAELIsZQBpyAANwAAAkADQBBGQsixlAGnKQAAIQBCByEBIAAgAVOtIQAgAFANAULIsZQBpykAACEAIAAQqwEhACAAEHpCyLGUAacpAAAhACAAEKQCIQBC0LGUAacgADcAAELa8JIBIQAgABBxQtCxlAGnKQAAIQAgABClAkKC5pMBIQAgABBxQtCxlAGnKQAAIQBCyQQhASAAIAGDIQAgABClAkKJ5pMBIQAgABBxQtCxlAGnKQAAIQBCkQIhASAAIAGDIQAgABClAkKR5pMBIQAgABBxQtCxlAGnKQAAIQBCpAghASAAIAGDIQAgABClAkKi5pMBIQAgABBxQtCxlAGnKQAAIQBCoBEhASAAIAGDIQAgABClAkKr5pMBIQBC0LGUAacpAAAhAUKAASECIAEgAoMhAUIAIQIgASACUq0hAULIsZQBpykAACECQgIhAyACIANTrSECIAEgAoMhASAAIAEQhQFCyuaTASEAQtCxlAGnKQAAIQFCyQQhAiABIAKDIQFCACECIAEgAlKtIQFC0LGUAacpAAAhAkKRAiEDIAIgA4MhAkIAIQMgAiADUq0hAiABIAKDIQFC0LGUAacpAAAhAkLZBiEDIAIgA4MhAiACeyECQgEhAyACIANVrSECIAEgAoMhASAAIAEQhQFC4uaTASEAQtCxlAGnKQAAIQFCyAQhAiABIAKDIQFCACECIAEgAlKtIQFC0LGUAacpAAAhAkKQAiEDIAIgA4MhAkIAIQMgAiADUq0hAiABIAKDIQEgACABEIUBEHhCyLGUAacpAAAhAEIBIQEgACABEAchAELIsZQBpyAANwAADAALCxB4QvvmkwEhACAAEHpCACEAQsixlAGnIAA3AAACQANAEEZCyLGUAacpAAAhAEIJIQEgACABU60hACAAUA0BQsixlAGnKQAAIQAgABCrASEAQsixlAGnKQAAIQEgARCmAiEBIAAgARCDAULIsZQBpykAACEAQgEhASAAIAEQByEAQsixlAGnIAA3AAAMAAsLEHhCnLOTASEAIAAQe0IAIQBCyLGUAacgADcAAAJAA0AQRkLIsZQBpykAACEAQgUhASAAIAFTrSEAIABQDQFCyLGUAacpAAAhAEIFIQEgACABEAohAEKEAiEBIAAgARAHIQBC2LGUAacgADcAAELYsZQBpykAACEAIAAQSCEAQuCxlAGnIAA3AABC2LGUAacpAAAhAEIDIQEgACABEAchACAAEEghAELosZQBpyAANwAAEHZC2IeTASEAQuCxlAGnKQAAIQEgARCrASEBIAAgARCDAUKlsZMBIQBC4LGUAacpAAAhASABELEBIQFCACECIAIQuAEhAiABIAIQtwEhASAAIAEQhAFCgueTASEAIAAQcULgsZQBpykAACEAIAAQpAIhACAAEKUCQvvmkwEhAELgsZQBpykAACEBIAEQpgIhASAAIAEQgwFCj+eTASEAQuCxlAGnKQAAIQEgARCxASEBIAEQsAEhASABEKsBIQEgACABEIMBQsKKkwEhAEKL2pMBIQEgACABEIMBQrL5kgEhACAAEHEQfULkACEAIAAQSiEAQuixlAGnKQAAIQEgACABEAohAELYsZQBpykAACEBQgEhAiABIAIQByEBIAEQSCEBIAAgARAHIQBC6LGUAacpAAAhAUIAIQJC4QAhAyADEEohAyACIAMQCCECQuIAIQMgAxBKIQNCACEEQrDMCyEFIAQgBRAHIQQgACABIAIgAyAEEAMhACAAEGwQfkK4+ZIBIQAgABBxEH1C5AAhACAAEEohAELosZQBpykAACEBIAAgARAKIQBC2LGUAacpAAAhAUICIQIgASACEAchASABEEghASAAIAEQByEAQuixlAGnKQAAIQFCACECQuEAIQMgAxBKIQMgAiADEAghAkLiACEDIAMQSiEDQgAhBEKwzAshBSAEIAUQByEEIAAgASACIAMgBBADIQAgABBsEH4QeELIsZQBpykAACEAQgEhASAAIAEQByEAQsixlAGnIAA3AAAMAAsLEHkLqAkBBH5CmueTASEAIAAQekIAIQBCyLGUAacgADcAAAJAA0AQRkLIsZQBpykAACEAQgchASAAIAFTrSEAIABQDQFCyLGUAacpAAAhACAAEKsBIQAgABB6QqjnkwEhACAAEHtCACEAQvCxlAGnIAA3AAACQANAEEZC8LGUAacpAAAhAEIHIQEgACABU60hACAAUA0BQq3nkwEhAELwsZQBpykAACEBIAAgARAHIQAgABAYIQBCMCEBIAAgARAIIQBC+LGUAacgADcAAELIsZQBpykAACEAQrXnkwEhAULwsZQBpykAACECIAEgAhAHIQEgARAYIQFCMCECIAEgAhAIIQEgACABEPMBIQBCgLKUAacgADcAAEKAspQBpykAACEAIAAQsAEhAEKIspQBpyAANwAAEHZCpPWSASEAQvixlAGnKQAAIQEgACABEIQBQq35kgEhAEKAspQBpykAACEBIAAgARCEAUL18JIBIQBCiLKUAacpAAAhASABEKsBIQEgACABEIMBQo2HkwEhAEKIspQBpykAACEBQsixlAGnKQAAIQIgASACUa0hASAAIAEQhQFCveeTASEAIAAQcULIsZQBpykAACEAQoiylAGnKQAAIQEgACABUa0hACAAUEUEQBCCAULM55MBIQBCHiEBIAAgARCEAQVCiLKUAacpAAAhACAAELEBIQBCyLGUAacpAAAhASABELEBIQEgACABEAghAEIMIQEgACABEAwhACAAELYBIQBCjhwhASAAIAGDIQBCACEBIAAgAVKtIQBCAiEBIAAgARAKIQBCASEBIAAgARAIIQBCyLGUAacpAAAhAUKIspQBpykAACECIAEgAhDsASEBIAAgARAHIQBCASEBIAAgARAIIQBCkLKUAacgADcAAEKQspQBpykAACEAIAAQgAFCzOeTASEAQt3nkwEhAUKQspQBpykAACECQgIhAyACIAMQByECIAEgAhAHIQEgARAYIQFCMCECIAEgAhAIIQEgACABEIQBCxB4QvCxlAGnKQAAIQBCASEBIAAgARAHIQBC8LGUAacgADcAAAwACwsQeUKOw5IBIQAgABBxEIIBQu+NkwEhAELj55MBIQEgACABEIMBEHhCyLGUAacpAAAhAEIBIQEgACABEAchAELIsZQBpyAANwAADAALCxB4QqPokwEhACAAEHpCACEAQsixlAGnIAA3AAACQANAEEZCyLGUAacpAAAhAEIHIQEgACABU60hACAAUA0BQsixlAGnKQAAIQAgABCrASEAIAAQekLIsZQBpykAACEAIAAQnAIhAEKYspQBpyAANwAAQr/okwEhAEKYspQBpykAACEBIAAgARCEAULM6JMBIQBCyLGUAacpAAAhAUIMIQIgASACEAohAUKsAiECIAEgAhAHIQFCmLKUAacpAAAhAiABIAIQByEBIAEQSCEBIAAgARCEAULe6JMBIQBCmLKUAacpAAAhAULcASECIAEgAhAHIQEgARBIIQEgACABEIQBQuvokwEhACAAEHEQggEQeELIsZQBpykAACEAQgEhASAAIAEQByEAQsixlAGnIAA3AAAMAAsLEHgL6gEBAn4QowJC+uiTASEAIAAQekLylZMBIQAgABBxENEBQrjFkgEhACAAEHEQdkL75pMBIQAgABBxQoXpkwEhACAAEH9C6emTASEAIAAQcULy6ZMBIQAgABB/QvnlkwEhACAAEHFCoeuTASEAIAAQf0LylZMBIQAgABBxQobskwEhACAAEH9CnLOTASEAIAAQcUL27JMBIQAgABB/EHhC7u2TASEAIAAQcRCBAhCnAhCoAkLp6ZMBIQAgABBxQgEhACAAEJQCQoPukwEhACAAEHEQggFCsuqSASEAQpLukwEhASAAIAEQgwEQeAssAQJ+QiAhASAAIAEQCiEAQgAhAULwkwkhAiABIAIQByEBIAAgARAHIQAgAAvtAwEDfkLD7pMBIQAgABB6QtLukwEhACAAEHtCACEAQqCylAGnIAA3AAACQANAEEZCoLKUAacpAAAhAEIDIQEgACABU60hACAAUA0BQqCylAGnKQAAIQBCBSEBIAAgARAKIQBCHSEBIAAgARAHIQBCqLKUAacgADcAAEKospQBpykAACEAQgEhASAAIAEQByEAIAAQSiEAQrCylAGnIAA3AAAQdkKn+ZIBIQBCoLKUAacpAAAhASABENwBIQEgACABEIMBQq35kgEhAEKwspQBpykAACEBIAEQqgEhASAAIAEQgwFCjfSSASEAQrCylAGnKQAAIQFCACECIAIQuAEhAiABIAIQtwEhASAAIAEQhAFC9fCSASEAQrCylAGnKQAAIQEgARCwASEBIAEQqwEhASAAIAEQgwFC6+iTASEAQtfukwEhASAAIAEQgwFC/fqSASEAQuDukwEhASAAIAEQgwFCsvmSASEAIAAQcUKospQBpykAACEAQgIhASAAIAEQByEAIAAQ3QEQ3wEhACAAEJQBQrj5kgEhACAAEHFCqLKUAacpAAAhAEIDIQEgACABEAchACAAEN0BEN8BIQAgABCUARB4QqCylAGnKQAAIQBCASEBIAAgARAHIQBCoLKUAacgADcAAAwACwsQeQu7BgEDfkIAIQBCqJ6UAacgADcAAEIAIQBCCiEBIAAgARBJQgAhAEICIQEgACABEElCASEAQgMhASAAIAEQSUIBIQBCCSEBIAAgARBJQgAhAEK4spQBpyAANwAAQpCdlAGnKQAAIQBCwLKUAacgADcAAEKonZQBpykAACEAQgwhASAAIAEQByEAQvgAIQEgACABEEshAELIspQBpyAANwAAQsiylAGnKQAAIQAgABCRASEAQtCylAGnIAA3AAACQANAEEZCAiEAIAAQSCEAQgMhASABEEghAUL4ACECIAEgAhAKIQEgACABU60hAELAspQBpykAACEBQtCylAGnKQAAIQIgASACU60hASAAIAGEIQAgAFANAUK4spQBpykAACEAQoAEIQEgACABU60hACAAEBdCuLKUAacpAAAhACAAEKoCIQBC2LKUAacgADcAABBDQhshACAAEJ0BEJgBIQBC4LKUAacgADcAAELAspQBpykAACEAQtiylAGnKQAAIQEgACABEBpC4LKUAacpAAAhAELYspQBpykAACEBQgghAiABIAIQByEBIAAgARAaQg4hACAAEEohAELYspQBpykAACEBQhAhAiABIAIQByEBIAAgARAaQhkhACAAEEohAELYspQBpykAACEBQhghAiABIAIQByEBIAAgARAaQgIhACAAEEghAEIDIQEgARBIIQFC+AAhAiABIAIQCiEBIAAgAVOtIQAgAFBFBEAQd0IOIQAgABBKIQAgABC8AUIZIQAgABBKIQAgABC8AUIPIQAgABCcARCbAUIQIQAgABCcARCbAUIaIQAgABCdARCbAUIbIQAgABCdARCbAUICIQAgABBIIQBCgJTr3AMhAUIDIQIgAhBIIQIgACABIAIQEyEAIAAQhwFCkJmUAacpAAAhAEKAlOvcAyEBQpiZlAGnKQAAIQIgACABIAIQEyEAIAAQhwEQeQtCkJmUAacpAAAhAEICIQEgACABEElCmJmUAacpAAAhAEIDIQEgACABEElC4LKUAacpAAAhAELAspQBpyAANwAAQriylAGnKQAAIQBCASEBIAAgARAHIQBCuLKUAacgADcAAAwACwsL2QcBAn5C/u6TASEAIAAQe0KonZQBpykAACEAQuiylAGnIAA3AAACQANAEEZC6LKUAacpAAAhAELIspQBpykAACEBIAAgAVOtIQAgAFANAULospQBpykAACEAIAAQkQEhAEKgnZQBpykAACEBIAAgARBMIQBC8LKUAacgADcAAELospQBpykAACEAQgEhASAAIAEQByEAIAAQkQEhAEL4spQBpyAANwAAQuiylAGnKQAAIQBCDCEBIAAgARAMIQBCASEBIAAgARAHIQBCgLOUAacgADcAABB2Qo30kgEhAEKAs5QBpykAACEBIAAgARCEAUKy+ZIBIQAgABBxQvCylAGnKQAAIQAgABCUAUK4+ZIBIQAgABBxQviylAGnKQAAIQAgABCUAUKG75MBIQAgABB7QgAhAEKIs5QBpyAANwAAAkADQBBGQoizlAGnKQAAIQBCuLKUAacpAAAhASAAIAFTrSEAIABQDQFCiLOUAacpAAAhACAAEKoCIQBC2LKUAacgADcAAELYspQBpykAACEAIAAQGyEAQvCylAGnKQAAIQEgACABEEwhAEKQs5QBpyAANwAAQtiylAGnKQAAIQBCCCEBIAAgARAHIQAgABAbIQBC+LKUAacpAAAhASAAIAEQSyEAQpizlAGnIAA3AABCkLOUAacpAAAhAEKYs5QBpykAACEBIAAgAVOtIQAgAFBFBEBC2LKUAacpAAAhAEIQIQEgACABEAchACAAEBshAEKgs5QBpyAANwAAQtiylAGnKQAAIQBCGCEBIAAgARAHIQAgABAbIQBCqLOUAacgADcAAEKgs5QBpykAACEAQgAhASABELgBIQEgACABELcBIQBCgLOUAacpAAAhASAAIAFRrSEAQrCzlAGnIAA3AABCqLOUAacpAAAhAEIAIQEgARC4ASEBIAAgARC3ASEAQoCzlAGnKQAAIQEgACABUa0hAEK4s5QBpyAANwAAQrCzlAGnKQAAIQBCuLOUAacpAAAhASAAIAGEIQAgAFBFBEAQd0KQs5QBpykAACEAIAAQlAFCmLOUAacpAAAhACAAEJQBQqCzlAGnKQAAIQAgABC8AUKos5QBpykAACEAIAAQvAEQd0Kws5QBpykAACEAIABQRQRAQuG/kgEhACAAEH8LQrizlAGnKQAAIQAgAFBFBEBC57+SASEAIAAQfwsQeRB5CwtCiLOUAacpAAAhAEIBIQEgACABEAchAEKIs5QBpyAANwAADAALCxB5EHhC6LKUAacpAAAhAEIBIQEgACABEAchAELospQBpyAANwAADAALCxB5EHgL4gIBA35Cju+TASEAIAAQehDjARB4EPIBEOQBEIYCEIICEIgCEPcBENIBEJkCEKICEKkCQpnvkwEhACAAEHtCACEAQsCzlAGnIAA3AAACQANAEEZCwLOUAacpAAAhAEKAASEBIAAgAVOtIQAgAFANAULAs5QBpykAACEAIAAQSiEAQsCzlAGnKQAAIQFCrAIhAiABIAIQByEBIAAgARBJQsCzlAGnKQAAIQBCASEBIAAgARAHIQBCwLOUAacgADcAAAwACwsQrAIQeUIAIQBCwLOUAacgADcAAAJAA0AQRkLAs5QBpykAACEAQoABIQEgACABU60hACAAUA0BQsCzlAGnKQAAIQBCrAIhASAAIAEQByEAIAAQSCEAQsCzlAGnKQAAIQFCICECIAEgAhAHIQEgACABEElCwLOUAacpAAAhAEIBIQEgACABEAchAELAs5QBpyAANwAADAALCxCrAhCtAgvRAgEBfkLIs5QBpyABNwAAQtCzlAGnIAA3AABCACEAQtizlAGnIAA3AAACQANAEEZCyLOUAacpAAAhACAAEBghAEIAIQEgACABUq0hAELYs5QBpykAACEBIAFQrSEBIAAgAYMhACAAUA0BQtCzlAGnKQAAIQBCyLOUAacpAAAhASAAIAEQ2gEhAELYs5QBpyAANwAAAkADQBBGQsizlAGnKQAAIQAgABAYIQBCACEBIAAgAVKtIQBCyLOUAacpAAAhASABEBghAUL8ACECIAEgAlKtIQEgACABgyEAIABQDQFCyLOUAacpAAAhAEIBIQEgACABEAchAELIs5QBpyAANwAADAALC0LIs5QBpykAACEAIAAQGCEAIABQRQRAQsizlAGnKQAAIQBCASEBIAAgARAHIQBCyLOUAacgADcAAAsMAAsLQtizlAGnKQAAIQAgAAucBAEDfkIAIQBC4LOUAacgADcAAAJAA0AQRkLgs5QBpykAACEAQqCZlAGnKQAAIQEgACABU60hACAAUA0BQuCzlAGnKQAAIQAgABBaIQBC6LOUAacgADcAAELos5QBpykAACEAIAAQGyEAQvCzlAGnIAA3AABC6LOUAacpAAAhAEIIIQEgACABEAchACAAEBshAEL4s5QBpyAANwAAQvizlAGnKQAAIQBC8LOUAacpAAAhASABUK0hASABUEUEQEKi75MBIQEFQvCzlAGnKQAAIQFCASECIAEgAlGtIQEgAVBFBEBCzPCTASEBBULws5QBpykAACEBQgIhAiABIAJRrSEBIAFQRQRAQuHwkwEhAQVClvGTASEBCwsLIAAgARCvAiEAIAAQF0Lgs5QBpykAACEAQgEhASAAIAEQByEAQuCzlAGnIAA3AAAMAAsLQgMhAELxwpIBIQEgACABEFshAEKAtJQBpyAANwAAQoC0lAGnKQAAIQAgAFBFBEBCgLSUAacpAAAhAELGk5MBIQEgACABEBwhAEKAtJQBpykAACEBQs2TkwEhAiABIAIQHCEBIAAgAYQhACAAEBdCgMCSASEAIAAQXCEAIAAQF0IDIQBCv/GTASEBIAAgARBbIQAgABAXQoDAkgEhACAAEFwhACAAEGohAEIDIQFCv/GTASECIAEgAhBbIQEgARBqIQEgACABUa0hACAAEBcLC5wCAQJ+QqCilAGnKQAAIQBCqKKUAacpAAAhASABUK0hASAAIAGDIQAgABAXQgAhAEKItJQBpyAANwAAAkADQBBGQoi0lAGnKQAAIQBCCiEBIAAgAVOtIQAgAFANAUKItJQBpykAACEAQgkhASAAIAFRrSEAIABQRQRAQqihlAGnKQAAIQAFQoi0lAGnKQAAIQAgABC0ASEACyAAEMICIQAgABC9AiEAQpC0lAGnIAA3AABCkLSUAacpAAAhAEL/ASEBIAAgAYMhACAAEGtCkLSUAacpAAAhAEIIIQEgACABEA4hACAAEGtCiLSUAacpAAAhAEIBIQEgACABEAchAEKItJQBpyAANwAADAALC0IUIQBCgQIhASAAIAEQSQt0AQJ+EE8QZRCwAhCKARCVARCjARD5ARC5ARC7AUIAIQBCvB4hASAAIAEQByEAIAAQGCEAIABQRQRAELECBRBvQqCilAGnKQAAIQBCqKKUAacpAAAhASABUK0hASAAIAGDIQAgAFBFBEAQrgIFEOMBCxBwCwtNAEIApyQAQgCnQgCnQoAQp/wLAEKIEKdCAKdC+A+n/AsAQrDMC6dCADwAAEKgiJQBp0IAp0L4K6f8CwBCoIiUAadCgJvuAjcAABCyAgtWAEIApyQAQgCnQgCnQoAQp/wLAEKIEKdCAKdC+A+n/AsAQrDMC6dCADwAAEK8HqdCATwAAEKgiJQBp0IAp0L4K6f8CwBCoIiUAadCgJvuAjcAABCyAgscACAAQv8BVgRAEAQLIABCCH5CoLSUAXynKQAACx4AIAFC/wFWBEAQBAsgAUIIfkKgtJQBfKcgADcAAAslAQF+Qpi0lAGnKQAAIQAgAFAEQBAGC0KYtJQBpyAAQgF9NwAAC1YAQqDElAGnIAE3AABCqMSUAacgADcAAEKoxJQBpykAACEAQqDElAGnKQAAIQEgACABVa0hACAAUEUEQEKoxJQBpykAACEABUKgxJQBpykAACEACyAAC8oCAQJ+QrDElAGnIAA3AABCsMSUAacpAAAhAEL8ASEBIAAgARALIQBC/AEhASAAIAEQCiEAQrDElAGnKQAAIQFC0AIhAiABIAIQCyEBQtACIQIgASACEAohASAAIAEQuAIhAEKwxJQBpykAACEBQvoCIQIgASACEAshAUL6AiECIAEgAhAKIQEgACABELgCIQBCsMSUAacpAAAhAUKwBCECIAEgAhALIQFCsAQhAiABIAIQCiEBIAAgARC4AiEAQrDElAGnKQAAIQFC9gQhAiABIAIQCyEBQvYEIQIgASACEAohASAAIAEQuAIhAEKwxJQBpykAACEBQrEHIQIgASACEAshAUKxByECIAEgAhAKIQEgACABELgCIQBCsMSUAacpAAAhAULwECECIAEgAhALIQFC8BAhAiABIAIQCiEBIAAgARC4AiEAIAALKwEBfkK5HCEBIAAgARAKIQBCDyEBIAAgARAHIQBCBCEBIAAgARAOIQAgAAsuAQF+QrOVAiEBIAAgARAKIQBC//8PIQEgACABEAchAEISIQEgACABEA4hACAAC6gBAQF+QrjElAGnIAE3AABCwMSUAacgADcAAEK4xJQBpykAACEAQpANIQEgACABEAshAELIxJQBpyAANwAAQsDElAGnKQAAIQBCCSEBIAAgARAKIQBCyMSUAacpAAAhASAAIAEQByEAQrjElAGnKQAAIQEgARC7AiEBQsjElAGnKQAAIQIgAhC6AiECIAEgAhAIIQFCCCECIAEgAhANIQEgACABhCEAIAALnwEBA35C0MSUAacgADcAAELQxJQBpykAACEAQpANIQEgACABEAshAELYxJQBpyAANwAAQtjElAGnKQAAIQBC0MSUAacpAAAhAUKQ9gAhAiABIAIQDCEBIAEQuQIhASABELsCIQFC2MSUAacpAAAhAkIJIQMgAiADEAwhAiACELoCIQIgASACEAghAUIIIQIgASACEA0hASAAIAGEIQAgAAvCAgECfkLgxJQBpyABNwAAQujElAGnIAA3AABC6MSUAacpAAAhACAAUEUEQELRth4hAELgxJQBpykAACEBQgUhAiABIAJZrSEBQuDElAGnKQAAIQJCDCEDIAIgA1mtIQIgASACEAchAULgxJQBpykAACECQhQhAyACIANZrSECIAEgAhAHIQFC4MSUAacpAAAhAkIZIQMgAiADWa0hAiABIAIQByEBBUKg0RghAELgxJQBpykAACEBQgUhAiABIAJZrSEBQuDElAGnKQAAIQJCCiEDIAIgA1mtIQIgASACEAchAULgxJQBpykAACECQhIhAyACIANZrSECIAEgAhAHIQFC4MSUAacpAAAhAkIZIQMgAiADWa0hAiABIAIQByEBC0ICIQIgASACEA0hASAAIAEQDiEAQg8hASAAIAGDIQAgAAtUAQJ+QvDElAGnIAA3AABC8MSUAacpAAAhAELwxJQBpykAACEBQqsBIQIgASACEAohAUILIQIgASACEA4hAUIMIQIgASACEAohASAAIAEQCCEAIAALxQsBAn5C+MSUAacgATcAAEKAxZQBpyAANwAAQoDFlAGnKQAAIQBCASEBIAAgAYMhAEKIxZQBpyAANwAAQoDFlAGnKQAAIQBCAyEBIAAgARAMIQBCBCEBIAAgARAKIQBCkMWUAacgADcAAEKAxZQBpykAACEAQojFlAGnKQAAIQFCBiECIAEgAhAKIQEgACABEAchAEKYxZQBpyAANwAAQoDFlAGnKQAAIQBCAyEBQvjElAGnKQAAIQJCCiEDIAIgAxAOIQJCiMWUAacpAAAhAyADUK0hAyACIAMQByECQgEhAyACIAODIQIgASACEAchAUIEIQIgASACEA0hASAAIAGEIQBCgMWUAacpAAAhAUL4xJQBpykAACECQgMhAyACIAMQCiECQgshAyACIAMQDiECQgQhAyACIAMQCiECIAEgAhAHIQEgARC/AiEBQgghAiABIAIQDSEBIAAgAYQhAEKAxZQBpykAACEBQvjElAGnKQAAIQJCCSEDIAIgAxAOIQJCAyEDIAIgAxAKIQIgASACEAchASABEL8CIQFCDCECIAEgAhANIQEgACABhCEAQpjFlAGnKQAAIQFC+MSUAacpAAAhAkIHIQMgAiADEAohAkILIQMgAiADEA4hAiABIAIQByEBIAEQvwIhAUIQIQIgASACEA0hASAAIAGEIQBCgMWUAacpAAAhAUIJIQIgASACEAohAUL4xJQBpykAACECQgkhAyACIAMQCiECQgshAyACIAMQDiECIAEgAhAHIQEgARC/AiEBQhQhAiABIAIQDSEBIAAgAYQhAEKAxZQBpykAACEBQojFlAGnKQAAIQJCCCEDIAIgAxAKIQIgASACEAchAUL4xJQBpykAACECQgohAyACIAMQCiECQgshAyACIAMQDiECIAEgAhAHIQEgARC/AiEBQhghAiABIAIQDSEBIAAgAYQhAEKAxZQBpykAACEBQvjElAGnKQAAIQJCDCEDIAIgAxAKIQJCCyEDIAIgAxAOIQIgASACEAchASABEL8CIQFCHCECIAEgAhANIQEgACABhCEAQpDFlAGnKQAAIQFC+MSUAacpAAAhAkIHIQMgAiADEA4hAiABIAIQByEBIAEQvwIhAUIgIQIgASACEA0hASAAIAGEIQBCgMWUAacpAAAhAUIIIQIgASACEAohAUL4xJQBpykAACECQhQhAyACIAMQCiECQgshAyACIAMQDiECIAEgAhAHIQEgARC/AiEBQiQhAiABIAIQDSEBIAAgAYQhAEIEIQFCiMWUAacpAAAhAiABIAIQCCEBQvjElAGnKQAAIQJCGCEDIAIgAxAKIQJCCyEDIAIgAxAOIQIgASACEAchASABEL8CIQFCKCECIAEgAhANIQEgACABhCEAQoDFlAGnKQAAIQFCAyECIAEgAoMhAUIDIQIgASACEAohAUL4xJQBpykAACECQhshAyACIAMQCiECQgshAyACIAMQDiECIAEgAhAHIQEgARC/AiEBQiwhAiABIAIQDSEBIAAgAYQhAEKIxZQBpykAACEBQvjElAGnKQAAIQJCHiEDIAIgAxAKIQJCCyEDIAIgAxAOIQIgASACEL4CIQFCMCECIAEgAhANIQEgACABhCEAQojFlAGnKQAAIQFCBiECIAEgAhAKIQFC+MSUAacpAAAhAkIoIQMgAiADEAohAkILIQMgAiADEA4hAiABIAIQByEBIAEQvwIhAUI0IQIgASACEA0hASAAIAGEIQBCkMWUAacpAAAhAUL4xJQBpykAACECQi0hAyACIAMQCiECQgshAyACIAMQDiECIAEgAhAHIQEgARC/AiEBQjghAiABIAIQDSEBIAAgAYQhAEKAxZQBpykAACEBQvjElAGnKQAAIQJCPCEDIAIgAxAKIQJCCyEDIAIgAxAOIQIgASACEAchASABEL8CIQFCPCECIAEgAhANIQEgACABhCEAIAALnAEBA35CoMWUAacgADcAAEKgxZQBpykAACEAQv8BIQEgACABgyEAQqjFlAGnIAA3AABCqMWUAacpAAAhAEI5IQEgACABEAohAEIJIQEgACABEA4hAEKoxZQBpykAACEBQgkhAiABIAIQDCEBIAEQugIhAUKgxZQBpykAACECQgghAyACIAMQDiECIAEgAhAHIQEgACABEMACIQAgAAsjAQF+QvgDIQEgACABEAohAEKAlOvcAyEBIAAgARALIQAgAAsZACAAEMICIQAgABC9AiEAIAAQwQIhACAAC5oEAQF+QrDFlAGnIAA3AABCsMWUAacpAAAhAEL8ASEBIAAgARAMIQAgAFCtIQAgAFBFBEBCsMWUAacpAAAhAEL8ASEBIAAgARALIQAFQrDFlAGnKQAAIQBC0AIhASAAIAEQDCEAIABQrSEAIABQRQRAQrDFlAGnKQAAIQBC0AIhASAAIAEQCyEAQgIhASAAIAEQCiEAQgMhASAAIAEQCyEAQjwhASAAIAEQByEABUKwxZQBpykAACEAQvoCIQEgACABEAwhACAAUK0hACAAUEUEQEKwxZQBpykAACEAQvQFIQEgACABEAshAELaACEBIAAgARAHIQAFQrDFlAGnKQAAIQBCsAQhASAAIAEQDCEAIABQrSEAIABQRQRAQrDFlAGnKQAAIQBCsAQhASAAIAEQCyEAQgIhASAAIAEQCiEAQgMhASAAIAEQCyEAQu4AIQEgACABEAchAAVCsMWUAacpAAAhAEL2BCEBIAAgARAMIQAgAFCtIQAgAFBFBEBCsMWUAacpAAAhAELiDiEBIAAgARALIQBCgAEhASAAIAEQByEABUKwxZQBpykAACEAQrEHIQEgACABEAwhACAAUK0hACAAUEUEQEKwxZQBpykAACEAQuIOIQEgACABEAshAEKIASEBIAAgARAHIQAFQrDFlAGnKQAAIQBC8BAhASAAIAEQCyEAQo8BIQEgACABEAchAAsLCwsLCyAAC6EFAQJ+QrjFlAGnIAA3AABCuMWUAacpAAAhAEI8IQEgACABU60hACAAUEUEQEK4xZQBpykAACEAQvwBIQEgACABEAohAAVCuMWUAacpAAAhAELaACEBIAAgAVOtIQAgAFBFBEBCuMWUAacpAAAhAEI8IQEgACABEAghAEIDIQEgACABEAohAEICIQEgACABEAshAEIBIQEgACABEAchAELQAiEBIAAgARAKIQAFQrjFlAGnKQAAIQBC7gAhASAAIAFTrSEAIABQRQRAQrjFlAGnKQAAIQBC2gAhASAAIAEQCCEAQgIhASAAIAEQCiEAQgEhASAAIAEQByEAQvoCIQEgACABEAohAAVCuMWUAacpAAAhAEKAASEBIAAgAVOtIQAgAFBFBEBCuMWUAacpAAAhAELuACEBIAAgARAIIQBCAyEBIAAgARAKIQBCAiEBIAAgARALIQBCASEBIAAgARAHIQBCsAQhASAAIAEQCiEABUK4xZQBpykAACEAQogBIQEgACABU60hACAAUEUEQEK4xZQBpykAACEAQoABIQEgACABEAghAELAxZQBpyAANwAAQsDFlAGnKQAAIQBCAiEBIAAgARALIQBCBiEBIAAgARAKIQBCASEBIAAgARAHIQBCwMWUAacpAAAhAUIBIQIgASACgyEBQgQhAiABIAIQCiEBIAAgARAHIQBC9gQhASAAIAEQCiEABUK4xZQBpykAACEAQpABIQEgACABU60hACAAUEUEQEK4xZQBpykAACEAQogBIQEgACABEAghAEICIQEgACABEAohAEIBIQEgACABEAchAEKxByEBIAAgARAKIQAFQrjFlAGnKQAAIQBCjwEhASAAIAEQCCEAQvAQIQEgACABEAohAAsLCwsLCyAAC3kBAn5CyMWUAacgADcAAELIxZQBpykAACEAQgghASAAIAFTrSEAIABQRQRAQoHhwLiklAwhAAVCkIq286HbPCEAC0LIxZQBpykAACEBQgchAiABIAKDIQFCBiECIAEgAhAKIQEgACABEA4hAEI/IQEgACABgyEAIAAL+QYBA35C0MWUAacgATcAAELYxZQBpyAANwAAQtjFlAGnKQAAIQBCkPYAIQEgACABEAwhAELgxZQBpyAANwAAQtjFlAGnKQAAIQBC4MWUAacpAAAhASAAIAEQCCEAQujFlAGnIAA3AABC2MWUAacpAAAhAEKQ9gAhASAAIAEQCyEAQgEhASAAIAGDIQBC8MWUAacgADcAAELQxZQBpykAACEAQgwhASAAIAFRrSEAIABQRQRAQuDFlAGnKQAAIQBC+AMhASAAIAEQCyEAQvjFlAGnIAA3AABC8MWUAacpAAAhACAAUEUEQEL4xZQBpykAACEAQgUhASAAIAFTrSEAIABQRQRAQgUhAAVC+MWUAacpAAAhAEIMIQEgACABU60hACAAUEUEQEIMIQAFQvjFlAGnKQAAIQBCFCEBIAAgAVOtIQAgAFBFBEBCFCEABUL4xZQBpykAACEAQhkhASAAIAFTrSEAIABQRQRAQhkhAAVCHiEACwsLCwVC+MWUAacpAAAhAEIFIQEgACABU60hACAAUEUEQEIFIQAFQvjFlAGnKQAAIQBCCiEBIAAgAVOtIQAgAFBFBEBCCiEABUL4xZQBpykAACEAQhIhASAAIAFTrSEAIABQRQRAQhIhAAVC+MWUAacpAAAhAEIZIQEgACABU60hACAAUEUEQEIZIQAFQh4hAAsLCwsLQvgDIQEgACABEAohAELoxZQBpykAACEBIAAgARAHIQAFQpD2ACEAQtDFlAGnKQAAIQEgARDGAiEBIAAgARALIQBCgMaUAacgADcAAELgxZQBpykAACEAQoDGlAGnKQAAIQEgACABEAshAEIBIQEgACABEAchAEKAxpQBpykAACEBIAAgARAKIQBCiMaUAacgADcAAEKIxpQBpykAACEAQpD2ACEBIAAgAVGtIQAgAFBFBEBC0MWUAacpAAAhAEIBIQEgACABUa0hAELwxZQBpykAACEBIAFQrSEBQtDFlAGnKQAAIQJCBiEDIAIgA1GtIQJC0MWUAacpAAAhA0IKIQQgAyAEUa0hAyACIAOEIQIgASACgyEBIAAgAYQhACAAUEUEQEKIxpQBpykAACEAQoDGlAGnKQAAIQEgACABEAchAEKIxpQBpyAANwAACwtC6MWUAacpAAAhAEKIxpQBpykAACEBIAAgARAHIQALIAAL/AYBAX5CkMaUAacgATcAAEKYxpQBpyAANwAAQpDGlAGnKQAAIQBCmMaUAacpAAAhASAAIAFRrSEAIABQRQRAQpjGlAGnKQAAIQAgABC9AiEABUKQxpQBpykAACEAQpjGlAGnKQAAIQEgACABEAghAEKQ9gAhASAAIAFZrSEAIABQRQRAQuwAIQAFQpjGlAGnKQAAIQBCkPYAIQEgACABEAshAEKgxpQBpyAANwAAQpjGlAGnKQAAIQBCkPYAIQEgACABEAwhACAAELkCIQBCqMaUAacgADcAAEKQxpQBpykAACEAQpD2ACEBIAAgARALIQBCoMaUAacpAAAhASAAIAFRrSEAQpDGlAGnKQAAIQFCkPYAIQIgASACEAwhASABELkCIQFCqMaUAacpAAAhAiABIAJRrSEBIAAgAYMhACAAUEUEQEKgxpQBpykAACEAQqjGlAGnKQAAIQEgACABELwCIQAFQgAhAEKwxpQBpyAANwAAQgAhAEK4xpQBpyAANwAAQgAhAELAxpQBpyAANwAAQgAhAELIxpQBpyAANwAAAkADQBC3AkKwxpQBpykAACEAQhAhASAAIAFTrSEAIABQDQFCmMaUAacpAAAhAEKwxpQBpykAACEBIAAgARDHAiEAQtDGlAGnIAA3AABC0MaUAacpAAAhAEKQxpQBpykAACEBIAAgAVetIQAgAFBFBEBCyMaUAacpAAAhAEIBIQEgACABEAchAELIxpQBpyAANwAAQtDGlAGnKQAAIQBCuMaUAacpAAAhASAAIAFVrSEAIABQRQRAQtDGlAGnKQAAIQBCuMaUAacgADcAAEKwxpQBpykAACEAQsDGlAGnIAA3AAALC0KwxpQBpykAACEAQgEhASAAIAEQByEAQrDGlAGnIAA3AAAMAAsLQsjGlAGnKQAAIQBCECEBIAAgAVGtIQAgAFBFBEBC7AAhAAVCoMaUAacpAAAhAEKWASEBIAAgARAKIQBCqMaUAacpAAAhASABEMQCIQEgACABEAchAEIEIQEgACABEA0hAELAxpQBpykAACEBIAAgAYQhAELYxpQBpyAANwAAQtjGlAGnKQAAIQBC/wAhASAAIAGDIQBCgAEhASAAIAGEIQBC2MaUAacpAAAhAUIHIQIgASACEA4hAUIIIQIgASACEA0hASAAIAGEIQALCwsLIAAL0AQBA35C4MaUAacgADcAAELgxpQBpykAACEAQv8AIQEgACABgyEAQuDGlAGnKQAAIQFCCCECIAEgAhAOIQFCByECIAEgAhANIQEgACABhCEAQujGlAGnIAA3AABC6MaUAacpAAAhAEIEIQEgACABEA4hAELwxpQBpyAANwAAQvDGlAGnKQAAIQBClgEhASAAIAEQCyEAQvjGlAGnIAA3AABC8MaUAacpAAAhAEKWASEBIAAgARAMIQAgABDFAiEAQoDHlAGnIAA3AABC+MaUAacpAAAhAEKQ9gAhASAAIAEQCiEAQoDHlAGnKQAAIQEgACABEAchAEKIx5QBpyAANwAAQojHlAGnKQAAIQBC6MaUAacpAAAhAUIPIQIgASACgyEBIAAgARDHAiEAQpDHlAGnIAA3AABCACEAQpjHlAGnIAA3AABCACEAQqDHlAGnIAA3AAACQANAELcCQpjHlAGnKQAAIQBCECEBIAAgAVOtIQAgAFANAUKIx5QBpykAACEAQpjHlAGnKQAAIQEgACABEMcCIQBCkMeUAacpAAAhASAAIAFXrSEAIABQRQRAQqDHlAGnKQAAIQBCDyEBQpjHlAGnKQAAIQJCBCEDIAIgAxAKIQIgASACEA0hASAAIAGEIQBCoMeUAacgADcAAAtCmMeUAacpAAAhAEIBIQEgACABEAchAEKYx5QBpyAANwAADAALC0L4xpQBpykAACEAQoDHlAGnKQAAIQEgARC7AiEBIAAgARDAAiEAQqDHlAGnKQAAIQEgACABhCEAIAALkAEBAX5CqMeUAacgADcAAEKox5QBpykAACEAQv8BIQEgACABgyEAQuwAIQEgACABU60hACAAUEUEQEKox5QBpykAACEAIAAQwQIhAAVCqMeUAacpAAAhAEKAASEBIAAgAYMhACAAUEUEQEKox5QBpykAACEAIAAQyQIhAAVCACEAQgEhASAAIAEQCCEACwsgAAvDBQEDfkKwx5QBpyAANwAAQrDHlAGnKQAAIQBC/wEhASAAIAGDIQBCuMeUAacgADcAAEKwx5QBpykAACEAQv//AyEBIAAgAVWtIQAgAFBFBEBCACEABUK4x5QBpykAACEAQuwAIQEgACABU60hACAAUEUEQEK4x5QBpykAACEAQgkhASAAIAEQDCEAIAAQugIhAEKwx5QBpykAACEBQgghAiABIAIQDiEBIAAgARAHIQBCwMeUAacgADcAAELAx5QBpykAACEAQoAQIQEgACABU60hACAAUEUEQEK4x5QBpykAACEAQgkhASAAIAEQCyEAQpD2ACEBIAAgARAKIQBCwMeUAacpAAAhAUKQ9gAhAiABIAIQCiEBQgshAiABIAIQDiEBIAAgARAHIQAgABC9AiEAQrDHlAGnKQAAIQEgACABUa0hAAVCACEACwVCuMeUAacpAAAhAEKAASEBIAAgAVOtIQAgAFBFBEBCsMeUAacpAAAhAELvACEBIAAgAVetIQAFQrDHlAGnKQAAIQBC/wAhASAAIAGDIQBCsMeUAacpAAAhAUIIIQIgASACEA4hAUIHIQIgASACEA0hASAAIAGEIQBCyMeUAacgADcAAELIx5QBpykAACEAQgQhASAAIAEQDiEAQtDHlAGnIAA3AABC0MeUAacpAAAhAEKIDiEBIAAgAVOtIQAgAFBFBEBC0MeUAacpAAAhAEKWASEBIAAgARALIQBCkPYAIQEgACABEAohAELQx5QBpykAACEBQpYBIQIgASACEAwhASABEMUCIQEgACABEAchAELYx5QBpyAANwAAQtjHlAGnKQAAIQBC2MeUAacpAAAhAULIx5QBpykAACECQg8hAyACIAODIQIgASACEMcCIQEgACABEMgCIQBCsMeUAacpAAAhASAAIAFRrSEABUIAIQALCwsLIAAL0gkBAX5C4MeUAacgATcAAELox5QBpyAANwAAQujHlAGnKQAAIQBCCyEBIAAgARAOIQBC8MeUAacgADcAAELox5QBpykAACEAQv8PIQEgACABgyEAQvjHlAGnIAA3AABC8MeUAacpAAAhAEIBIQEgACABgyEAQoDIlAGnIAA3AABC+MeUAacpAAAhAELgx5QBpykAACEBIAEQxgIhASAAIAEQCiEAQgshASAAIAEQDiEAQojIlAGnIAA3AABC4MeUAacpAAAhAEIBIQEgACABUa0hACAAUEUEQEIDIQBCiMiUAacpAAAhAUKAyJQBpykAACECIAJQrSECIAEgAoUhASAAIAEQByEABULgx5QBpykAACEAQgIhASAAIAFRrSEAIABQRQRAQvDHlAGnKQAAIQBCiMiUAacpAAAhAUIEIQIgASACEAohASAAIAEQByEAIAAQvwIhAAVC4MeUAacpAAAhAEIDIQEgACABUa0hACAAUEUEQELwx5QBpykAACEAQojIlAGnKQAAIQFCAyECIAEgAhAKIQEgACABEAchACAAEL8CIQAFQuDHlAGnKQAAIQBCBCEBIAAgAVGtIQAgAFBFBEBC8MeUAacpAAAhAEKAyJQBpykAACEBQgYhAiABIAIQCiEBIAAgARAHIQBCiMiUAacpAAAhASAAIAEQByEAIAAQvwIhAAVC4MeUAacpAAAhAEIFIQEgACABUa0hACAAUEUEQELwx5QBpykAACEAQgkhASAAIAEQCiEAQojIlAGnKQAAIQEgACABEAchACAAEL8CIQAFQuDHlAGnKQAAIQBCBiEBIAAgAVGtIQAgAFBFBEBC8MeUAacpAAAhAEKAyJQBpykAACEBQgghAiABIAIQCiEBIAAgARAHIQBCiMiUAacpAAAhASAAIAEQByEAIAAQvwIhAAVC4MeUAacpAAAhAEIIIQEgACABUa0hAELgx5QBpykAACEBQg4hAiABIAJRrSEBIAAgAYQhACAAUEUEQELwx5QBpykAACEAQgQhASAAIAEQCiEAQojIlAGnKQAAIQEgACABEAchACAAEL8CIQAFQuDHlAGnKQAAIQBCCSEBIAAgAVGtIQAgAFBFBEBC8MeUAacpAAAhAEIIIQEgACABEAohAEKIyJQBpykAACEBIAAgARAHIQAgABC/AiEABULgx5QBpykAACEAQgohASAAIAFRrSEAIABQRQRAQgQhAEKAyJQBpykAACEBIAAgARAIIQBCiMiUAacpAAAhASAAIAEQByEAIAAQvwIhAAVC4MeUAacpAAAhAEILIQEgACABUa0hACAAUEUEQELwx5QBpykAACEAQgMhASAAIAEQCiEAQojIlAGnKQAAIQEgACABEAchACAAEL8CIQAFQuDHlAGnKQAAIQBCDCEBIAAgAVGtIQAgAFBFBEBCgMiUAacpAAAhAEKIyJQBpykAACEBIAAgARC+AiEABULgx5QBpykAACEAQg0hASAAIAFRrSEAIABQRQRAQoDIlAGnKQAAIQBCBiEBIAAgARAKIQBCiMiUAacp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aXJnb3xMaWJyYXxTY29ycGlvfFNhZ2l0dGFyaXVzfENhcHJpY29ybnxBcXVhcml1c3xQaXNjZXMAU3VuAE1vb24ATWFycwBNZXJjdXJ5AEp1cGl0ZXIAVmVudXMAU2F0dXJuAFJhaHUAS2V0dQBmYW1pbHl8em9kaWFjfHRyaWFkfHN0YXJ8cmVwZWF0fHR1dG9yaWFsAG5vbmV8b3JkaW5hcnl8bWFuZHVraXxtYXJrYXRpfHNpbWhhdmFsb2thbmF8dW5yZXNvbHZlZABlbXB0eXxzdXBwb3J0fGNoYWxsZW5nZXx1bmtub3dufG1peGVkAGVuZW15fG5ldXRyYWx8ZnJpZW5kfHNhbWUAcG9saWN5AGthbGFfcG9saWN5AGZhbWlseQB6b2RpYWMAdHJpYWQAc3RhcgByZXBlYXQAdHV0b3JpYWwAbWV0aG9kAG1lYW4xNQBhY3R1YWwAZWxhcHNlZAB0b3RhbABsYWduYQBtb29uAHZhcmlhbnQAbmF0YWxfYW5jaG9ycwBhY3RpdmVfYW5jaG9ycwBhbmNob3JfYmFzaXMAbmF0YWwAYWN0aXZlAGRlaGEAaml2YQBlYXN0IHBvc2l0aXZlLCBub3J0aCB0cmF2ZWwgcG9zaXRpdmUsIHdlc3QgYW5kIHNvdXRoIG5lZ2F0aXZlAGVhc3QgbmVnYXRpdmUsIHNvdXRod2VzdCBwb3NpdGl2ZQBzb3V0aCBuZWdhdGl2ZSwgcmV0dXJuIHdlc3QAbm9ydGggbmVnYXRpdmUAYWR2ZXJzaXR5IGFuZCBjb25maW5lbWVudABwcm9wZXJ0eSwgZ2FpbnMgYW5kIG1hcnJpYWdlAHdlc3QgbmVnYXRpdmUAc291cmNlcwBwYWlyAGRpcmVjdGlvbl9kaXNwdXRlZABzcGVjaWFsXzEwMgBtYXRlcm5hbCwgYXV0aG9yaXR5IGFuZCBpbGxuZXNzIG1vdGlmcwBzYW5za3JpdF8xMTAAbW9ydGFsaXR5IG1vdGlmAHNhbnNrcml0X3BhcmFsbGVsAE1pc2hyYSBJSSwgdmVyc2UgNTgAZ3JvdXBfNDYAMTAx4oCTMTAyfDEwM3wxMDTigJMxMDV8MTA24oCTMTA4fDEwNuKAkzEwOHwxMDbigJMxMDgAZmFtaWx5IGFuZCBzb2NpYWwgc3RyYWluLCBleHRlcm5hbCBoYXphcmRzfHJlc291cmNlcywgZWxkZXIgcmVsYXRpdmVzLCBkaW1pbmlzaGVkIGVuZXJneXxyZWxhdGlvbnNoaXBzLCBwcm9wZXJ0eSwgZGlzcnVwdGlvbnxob3VzZWhvbGQsIGNoaWxkcmVuLCBzdGF0dXN8YXV0aG9yaXR5LCBkaXNwbGFjZW1lbnQsIGZhdGhlciwgd2F0ZXJ8ZHdlbGxpbmcgYW5kIGZhdGhlcgBwYWlyXzEwOV8xMTEAZmV2ZXIAa2luc2hpcCBsb3NzAHNwb3VzZSBoZWFsdGgAZXh0ZW5kZWQgZmFtaWx5AHBhc3NhZ2VfMTE0XzExOQBiaXJ0aF9wYWRhAGFjdGl2ZV9wYWRhAHNhdnlhAHllYXJfZGF5cwBjb250aW51YXRpb24AYmFsYW5jZV9tZXRob2QAYW5ndWxhcnxtZWFuMTV8YWN0dWFsAGJpcnRoX2VsYXBzZWQAYmlydGhfZGl2aXNpb24AYmlydGhfdGFibGVfZGl2aXNpb24AdGFibGVfZGl2aXNpb24AdGFibGVfc2xvdABtaW5vcl90YWJsZV9zbG90AG1pbm9yX29mZnNldABlbGFwc2VkX3llYXJzAHJvd19iaXRzAHJvd195ZWFycwBpbmRleAByZW1haW5pbmcAbWlub3JfaW5kZXgAZW50cnkAaWxsbmVzc3xoYXJ2ZXN0fGxlYXJuaW5nfGluY29tZXxyaXZhbHJ5fG1hcml0YWwgc3RyYWlufGF1dGhvcml0eXxtb3J0YWxpdHl8aW5jb21lfG1pc2NvbmR1Y3R8dHJhZGV8c3VjY2Vzc3xmaXJlfHJlY29nbml0aW9ufHJpdmFscnl8bWFyaXRhbCBzdHJhaW58ZXllc2lnaHR8bGl2ZWxpaG9vZCBvYnN0YWNsZXN8aW5jb21lfGZldmVyfG1hdGVybmFsIGtpbnxyaXZhbHJ5fHRoZWZ0fGFybWFtZW50c3xpbmp1cnl8ZGlzcHV0ZXN8ZW5qb3ltZW50fGRpc3RyZXNzfG9mZmljaWFsIGRpc2FwcHJvdmFsfGZhbWlseSByZXNwZWN0fGZhdm91cnxwYXRlcm5hbCBvYnN0YWNsZXN8ZWR1Y2F0aW9uIGFuZCBpbmNvbWV8d2F0ZXJ8aGFydmVzdHxhYnVuZGFuY2V8ZGlzcHV0ZXN8Z2FpbnN8aW5jb21lfGFuaW1hbHN8Y2hpbGRyZW58cml2YWxyeXxsaXZlc3RvY2sgdHJhZGV8YW5pbWFsc3x0cmF2ZWx8d2VhbHRofGdhaW5zfGtpbnNoaXB8bWF0ZXJuYWwgc3VwcG9ydHxjaGlsZHJlbnxyaXZhbHJ5fGFmZmVjdGlvbnxpbGxuZXNzfGNoaWxkcmVufGdhaW5zfGtpbnNoaXB8cGF0ZXJuYWwgc3VwcG9ydHxtYXRlcm5hbCBkaXNwdXRlfGZhbWlseSBnYWluc3xyaXZhbHJ5fG1hcml0YWwgZGlzcHV0ZXx3YXRlcnxnYWluc3xmaW5hbmNpYWwgbG9zc3xvZmZpY2lhbCBjb25mbGljdHxsYW5kfGdhaW5zfHJlcHRpbGVzfHdhdGVyfHRyYWRlfGlsbG5lc3N8Z2FpbnN8Z2FpbnN8bGFuZHxzdWNjZXNzfHN1Y2Nlc3N8c2F2aW5nc3xkaXNwdXRlc3xnYWluc3xpbGxuZXNzfGNoaWxkcmVufGNoaWxkcmVufGhhcnZlc3R8d2VsbGJlaW5nfHRveGljaXR5fGdhaW5zfHJpdmFscnl8cHJvcGVydHl8YW5pbWFsc3x0cmVlIGhhemFyZHxnYWluc3xleWVzaWdodHx0cmF2ZWx8d2VhbHRofHN1Y2Nlc3N8cml2YWxyeXxkaXNjb250ZW50fG1vcnRhbGl0eXx3ZWxsYmVpbmd8d2VhbHRofHJlY29nbml0aW9ufGdhaW5zfGdhaW5zfGZldmVyfHJpdmFscnl8bWFyaXRhbCBkaXNwdXRlfHdhdGVyfGZvcnR1bmUAaWxsbmVzc3xoYXJ2ZXN0fGxlYXJuaW5nfGluY29tZXxyaXZhbHJ5fG1hcml0YWwgaGFybW9ueXxhdXRob3JpdHl8bW9ydGFsaXR5fGluY29tZXxtaXNjb25kdWN0fHRyYWRlfHN1Y2Nlc3N8ZmlyZXxyZWNvZ25pdGlvbnxyaXZhbHJ5fG1hcml0YWwgc3RyYWlufGV5ZXNpZ2h0fHRveGljaXR5fGluY29tZXxmZXZlcnxtYXRlcm5hbCBraW58cml2YWxyeXx0aGVmdHxsZWFybmluZ3xpbmp1cnl8ZGlzcHV0ZXN8ZW5qb3ltZW50fGVuam95bWVudHxvZmZpY2lhbCBjb25mbGljdHxraW5zaGlwfHJlcHV0YXRpb258cGF0ZXJuYWwgb2JzdGFjbGVzfGVkdWNhdGlvbiBhbmQgaW5jb21lfGRpc2dyYWNlfGJ1c2luZXNzIGxvc3N8ZW5qb3ltZW50fGRpc3B1dGVzfGdhaW5zfGluY29tZXxhbmltYWxzfG1peGVkfHJpdmFscnl8cHJvcGVydHl8ZGlzdHJlc3N8dHJhdmVsfHdlYWx0aHxnYWluc3xzaWJsaW5nIHN1cHBvcnR8bWF0ZXJuYWwgc3VwcG9ydHxjaGlsZHJlbnxyaXZhbHJ5fGFmZmVjdGlvbnxpbGxuZXNzfGNoaWxkcmVufGdhaW5zfHNpYmxpbmcgc3VwcG9ydHxwYXRlcm5hbCBzdXBwb3J0fG1hdGVybmFsIGRpc3RyZXNzfHRyYWRlfHByb3BlcnR5fG1hcml0YWwgc3RyYWlufHdhdGVyfHByb3BlcnR5fGZpbmFuY2lhbCBsb3NzfG9mZmljaWFsIGNvbmZsaWN0fGxhbmR8Z2FpbnN8aWxsbmVzc3xlbmpveW1lbnR8dHJhZGV8ZmluYW5jaWFsIGxvc3N8cHJvcGVydHl8Z2FpbnN8bGFuZHxzdWNjZXNzfHByb3BlcnR5fGNvbWZvcnR8ZGlzcHV0ZXN8dHJhZGV8aWxsbmVzc3xjaGlsZHJlbnxjaGlsZHJlbnx3ZWFsdGh8d2VsbGJlaW5nfGFuaW1hbHN8Z2FpbnN8cml2YWxyeXx3ZWFsdGh8cml2YWxyeXx0b3hpY2l0eXxnYWluc3xleWVzaWdodHx0cmF2ZWx8d2VhbHRofHN1Y2Nlc3N8bGVhcm5pbmd8ZGlzY29udGVudHxtb3J0YWxpdHl8cHJvcGVydHl8d2VhbHRofG9mZmljaWFsIHN1cHBvcnR8aGFydmVzdHx0cmFkZXxmZXZlcnxlZHVjYXRpb24gYW5kIGluY29tZXxtYXJpdGFsIGRpc3B1dGV8d2F0ZXJ8Zm9ydHVuZQByaXZhbHJ5fHdlbGxiZWluZ3xpbGxuZXNzfHdlbGxiZWluZ3x3ZWxsYmVpbmd8d2VsbGJlaW5nfD98YXV0aG9yaXR5fGNvbXBhbmlvbnNoaXB8c2VwYXJhdGlvbnxjb21wYW5pb25zaGlwfGxlYXJuaW5nfGNvbXBhbmlvbnNoaXB8ZGlzcHV0ZXN8P3w/fGZhbWlseSBsb3NzfHN0dWR5fGFjaGlldmVtZW50fHdlYWx0aHx0cmF2ZWx8Y29uZmxpY3R8aG91c2Vob2xkfGlsbG5lc3N8ZnJpZW5kc2hpcHxyZWNvZ25pdGlvbnxmcmllbmRzaGlwfGRpc3RyZXNzfHJpdmFscnl8dHJhdmVsfGlsbG5lc3N8aG91c2Vob2xkfHN0dWR5fGhvdXNlaG9sZHw/fGZhbWlseSBjb25mbGljdHxnYWluc3x0cmF2ZWx8Z2FpbnN8bGVhcm5pbmd8Z2FpbnN8aGFyZHNoaXB8P3w/fGZhbWlseSBjb25mbGljdHxob3VzZWhvbGR8b2JzZXJ2YW5jZXxjb21mb3J0fHRyYXZlbHxyaXZhbHJ5fGFidW5kYW5jZXxpbmp1cnl8YWJ1bmRhbmNlfGRldm90aW9ufGFidW5kYW5jZXxzZXBhcmF0aW9ufGNvbmZsaWN0fHN0dWR5fGlsbG5lc3N8c3R1ZHl8ZGV2b3Rpb258c3R1ZHl8P3w/fGRldm90aW9ufGlsbG5lc3N8ZGV2b3Rpb258ZGV2b3Rpb258ZGV2b3Rpb258ZGlzcGxhY2VtZW50fD98P3xyaXZhbHJ5fGhvdXNlaG9sZHxyZWNvZ25pdGlvbnxlZHVjYXRpb258dHJhdmVsfGRpc3B1dGVzfGxlYXJuaW5nfGZhbWlseSBjb25mbGljdHxwcm9wZXJ0eXxyZWNvZ25pdGlvbnxwcm9wZXJ0eXxsb3NzADbigJM4fDjigJMxMHwxMeKAkzEzfDEz4oCTMTV8MTbigJMxN3wxOOKAkzIwfDIw4oCTMjJ8MjPigJMyNXwyNeKAkzI3fDI44oCTMzB8MzDigJMzMnwzM+KAkzM1ADHigJMzfDTigJM2fDbigJM4fDnigJMxMXwxMeKAkzEzfDE04oCTMTZ8MTbigJMxOHwxOeKAkzIxfDIx4oCTMjN8MjTigJMyNnwyNuKAkzI4fDI54oCTMzEAMnwz4oCTNnw24oCTMTB8MTHigJMxNnwxN+KAkzIxfDIy4oCTMjZ8MjfigJMzMXwzMuKAkzM2fDM34oCTNDB8NDHigJM0NHw0NeKAkzQ5fDUw4oCTNTUAY291cmFnZSBhbmQgdGhlZnQgbW90aWZ8cHJvc3Blcml0eXxrbm93bGVkZ2V8cnVsZXJzaGlwfG9mZmljaWFsIHJlY29nbml0aW9ufHNjaG9sYXJzaGlwfGNvdW5zZWx8c2NhcmNpdHl8a25vd2xlZGdlfG1pc2NvbmR1Y3QgbW90aWZ8dHJhZGV8Zm9vZCBhbmQgd2VhbHRoAHdlbGxiZWluZyBhbmQgc3RhdHVzfGZ1bGx8YWR2ZXJzZXxmYW1pbHksIHN0dWR5IGFuZCBzcGVlY2h8ZmF2b3VyYWJsZXxvdGhlcndpc2V8c2libGluZ3MsIGVuZHVyYW5jZSBhbmQgcmVjb2duaXRpb258ZmF2b3VyYWJsZXxvdGhlcndpc2V8a2luLCBsYW5kIGFuZCBob21lfGZhdm91cmFibGV8b3RoZXJ3aXNlfGNoaWxkcmVuLCBmcmllbmRzaGlwIGFuZCBsZWFybmluZ3xmdWxsfG90aGVyd2lzZXxjb25mbGljdCBhbmQgaWxsbmVzcyBtb3RpZnN8bWl4ZWR8YWR2ZXJzZXxtYXJyaWFnZSwgaG91c2Vob2xkIGFuZCByZWNvZ25pdGlvbnxmdWxsfGhhbGZ8cHJvcGVydHkgbG9zcyBhbmQgYWR2ZXJzaXR5fGhhbGZ8YWR2ZXJzZXxkdXR5LCBmYW1pbHkgYW5kIGN1bHRpdmF0aW9ufGZ1bGx8aGFsZnxvZmZpY2UsIGhvbm91ciBhbmQgZmVsbG93c2hpcHxmdWxsfG1peGVkfGdhaW5zLCBjb21tdW5pdHkgYW5kIHJlbGF0aW9uc3xmdWxsfHJlZHVjZWR8ZXhwZW5zZXMgYW5kIGludGVycnVwdGVkIHdvcmt8aGFsZnxhZHZlcnNlADAxOTUzMDYATGFnbmF8Q2hhbmRyYXxTdXJ5YQBSdWNoYWthfEJoYWRyYXxIYW1zYXxNYWxhdnlhfFNoYXNoYQA1NzsASGFyc2hhfFNhcmFsYXxWaW1hbGEAQnVkaGEgQWRpdHlhIChiYXNpYykAQ2hhbmRyYSBNYW5nYWxhIChiYXNpYyBjb25qdW5jdGlvbikAR2FqYWtlc2FyaSAoYmFzaWMgTW9vbiBwcm9maWxlKQBnYWpha2VzYXJpAGNoZWNrcwBhbmd1bGFyAGJlbmVmaWNfY29udGFjdABub3RfZGViaWxpdGF0ZWQAbm90X25hdHVyYWxfZW5lbXlfc2lnbgBub3RfY29tYnVzdABjb250YWN0cwBzdGF0dXMAdW5yZXNvbHZlZABub3RfZm9ybWVkAG5hYmhhc2EAYXNocmF5YQBSYWpqdXxNdXNhbGF8TmFsYQBzYW5raHlhX2NhbmRpZGF0ZQBHb2xhfFl1Z2F8U2h1bGF8S2VkYXJhfFBhc2hhfERhbWF8VmVlbmEAc2Fua2h5YV9zdGF0dXMAc3VwcHJlc3NlZABwZW5kaW5nIG90aGVyIE5hYmhhc2EgZXhjbHVzaW9ucwBtYW5nYWwATGFnbmEAeW9nYXMATGFnbmF8TW9vbnxWZW51cwBhbm51YWxfcHJvZmlsZQBjaXZpbCBhbm5pdmVyc2FyeTsgc2VwYXJhdGUgZnJvbSAzNjAtZGF5IHByb2ZpbGUAdmVudXNfYXBvZ2VlX3ZhcmlhbnQAbGltaXRhdGlvbnMARml2ZSBwbGFuZXRhcnkgY29ycmVjdGlvbiBzZXF1ZW5jZXMgbGFjayBpbmRlcGVuZGVudCBmaW5hbC1sb25naXR1ZGUgdmFsaWRhdGlvbi4ATGFnbmEgdXNlcyBzdXBwbGllZCBmcmFtZSBvZmZzZXQgYW5kIG1vZGVybiBnZW9tZXRyeTsgdW5pZmllZCBjbGFzc2ljYWwgZnJhbWUgdW5yZXNvbHZlZC4AR2hhdGkgc3ViZGl2aXNpb24gYW5kIGNhbGVuZGFyIGNvbnZlbnRpb25zIHVucmVzb2x2ZWQuAEZ1bGwgU2hhZGJhbGEsIEJoYXZhIEJhbGEsIFlvZ2EvRG9zaGEgY2F0YWxvZ3VlLCBhbHRlcm5hdGl2ZSBEYXNoYXMsIEFyZ2FsYSBhbmQgcnVsZSBwcmVjZWRlbmNlIGluY29tcGxldGUuAENvbXBhdGliaWxpdHkgaXMgYSBjYW5kaWRhdGUgc2NvcmluZyBwcm9maWxlLCBub3QgYSByZWxhdGlvbnNoaXAgcmVjb21tZW5kYXRpb24uAE5vIGZpbmFsIHByZWRpY3RpdmUganVkZ21lbnQuAG5hdGFsX29jY3VwYW50cwBhY3RpdmVfb2NjdXBhbnRzAGFuY2hvcl9vY2N1cGFudHMAaG91c2VzAG9jY3VwYW50cwBhc3BlY3RvcnMAbG9yZABsb3JkX3NpZ24Admltc2hvdHRhcmkAYW5jaG9ycwBiaXRzAG5hbWVkXzEyMwBjb3VudF8xMjMAbmFtZWRfMTI4AHBvbGFyaXR5AHNwZWNpZmljXzEyNABmZWFyAGJvZHkAY291bnRfcGFzc2FnZQBub25lfDQ2LjEyM3w0Ni4xMjR8NDYuMTI0fDQ2LjEyNQBjb21wZXRpbmdfbGlzdHMAZGltaW5pc2hlZF9tb29uAHVuYXNzZXNzZWR8d2F4aW5nfHdhbmluZyBwcm94eQBhYnNlbnQAdGFnc18xMjZfMTI3AGZpcmV8fHdlYXBvbnN8d2luZHx8fGFiZG9taW5hbCBpbGxuZXNzfHBvaXNvbiAoUmFodSl8cG9pc29uIChLZXR1KQB3YXRlciAod2FuaW5nIHByb3h5KQBydWxlcwBhbXNhAGFtc2Ffc3RhdHVzAGVkaXRpb24tdmFyaWFudABhdHRlc3RlZABhbXNhX3NvdXJjZQBNaXNocmEgSUksIHZlcnNlIDcwAEJQSFMgNDYAaG91c2UAaG91c2VfbW9kaWZpZXIAdW5rbm93bgBmaXJzdF9ob3VzZV9kaWduaWZpZWQAZmllbGQAY29tYmluZWQAam9pbnQAc3VwcG9ydF9iaXRzAGNoYWxsZW5nZV9iaXRzAHVua25vd25fYml0cwBib3RoX2FmZmVjdGVkAGNoNDkAY2g2NQBjaDY0AGV2aWRlbmNlAGRpdmlzaW9uAHNsb3QAbWlub3JfbG9yZABtaW5vcl9uYXR1cmUAcmVsYXRpb24AYWRqdXN0ZWQAZ3JhaGFzAHN0cmFpbnxyZWNvZ25pdGlvbnxpbmp1cnl8cmVzb3VyY2VzfGZhbWlseXxlZHVjYXRpb258YWR2ZXJzaXR5AGNvbXBhcmlzb24Ac2FtZSB0YWcAZGlmZmVyZW50IHRhZ3MAcmV2ZXJzZSB3aGVlbAByZXZlcnNlX3BhcmFsbGVsADY0LjQ1ADY0LjQ5AHNvdXJjZV9ub3RlcwBNaXNocmEgY29tcGFyaXNvbiDCtyBBcXVhcml1cyBkaXZpc2lvbiwgc2Vjb25kIFRhdXJ1cyBtYWpvci4ANDkuMjkgZGFtYWdlZCByZWFkaW5nLiBQcm9wZXJ0eSBpcyBwcm92aXNpb25hbC4ANjQuNDEgYW5kIDY0LjQ0IGJvdGggbmFtZSBTYXR1cm4uIFN1biB1bmFzc2lnbmVkLgBNZXJjdXJ5IHN1cHBvcnRlZCBieSBNaXNocmEsIHZlcnNlIDI1IChTYW5za3JpdCkuAE1lcmN1cnkgc3VwcG9ydGVkIGJ5IE1pc2hyYSwgdmVyc2UgMzggKEhpbmRpIGdsb3NzKS4AUHJhdHlhbnRhcmRhxZvEgXxTxatr4bmjbWF8UHLEgeG5h2EAbGV2ZWwAc2lnbgBzdGFydABlbmQAc291dGh8bm9ydGh8c291dGh8ZWFzdHxlYXN0fG5vcnRofHdlc3QAZGV0YWlsAHN1YnBlcmlvZHMAZXh0ZW5zaW9uAEJQSFMgNTEuMeKAkzIgcHJvcG9ydGlvbmFsIHJlY3Vyc2lvbiwgZXhwZXJpbWVudGFsIGZvciBLxIFsYWNoYWtyYQByb2xsb3ZlcgBhdF95ZWFyAGZyb21fc2lnbgBvcHRpb25zAHBhZGEAZmlyc3QAc2Vjb25kAHRhYmxlAGJhc2lzAGRpcmVjdAByZWZsZWN0ZWQgY29tcGFyaXNvbiBvbmx5AGVxdWFsX3RhZ3MAbm90ZXMANDkuMjkgZGFtYWdlZCByZWFkaW5nAE1lcmN1cnkgcGVyIE1pc2hyYSBjb21tZW50YXJ5IG9yIHRleHQAc2F0dXJuX3ZhcmlhbnRzADY0LjQxAGRpc3BsYWNlbWVudAA2NC40NABwYXRlcm5hbCBraW4sIGlsbG5lc3MgYW5kIGF1dGhvcml0eQBtYXJrYXRpAGNvbnRleHR1YWwAbGVvX3RvX2NhbmNlcgBlaXRoZXJfZGlyZWN0aW9uAHJlbGF0aW9uX21ham9yX3RvX21pbm9yAHJlbGF0aW9uX2FzeW1tZXRyaWMAZGlyZWN0aW9ucwBlYXN0fHNvdXRofHdlc3R8bm9ydGgAc2lnbl9iYXNpcwBpbmZlcnJlZCBmcm9tIHdhdGVyIHRyaXBsaWNpdHkAQlBIUyA0AGxvcmRfc3RyZW5ndGgAb2NjdXBhbnRfc3RyZW5ndGgAcGFpcl9wYXNzYWdlAG5vZGVfbWFzawB5b2dhX2NvbnRleHQAYmFzaWMAcXVhbGlmaWVkAHNjb3BlAE5hdGFsIGZvcm1hdGlvbnMsIHdpdGhvdXQgaW5mZXJyZWQgcGVyaW9kIGFjdGl2YXRpb24AcmVhZGluZ19zY29wZQBIaXN0b3JpY2FsIGFubm90YXRpb25zIG9ubHkuIE5vIHN5bnRoZXNpemVkIHByb2dub3NpcyBvciBwcmVzY3JpYmVkIHJlbWVkeS4AMDEyMTAxMDAyMjExMDIwMjAyMjExMDIyMTEwAEFCQ0RERUZDRkdHSElKSUpLS0VMTUxOQU5IQgA0MjMyMjMzMzAxMzIyMTI0MzIyMzMzMzIyMjIwMzM0MzIzMTMzMTMwMzEyMjM0MjIxMTIyMjIwMjIyMjI0MTEyMjEwMjIxMjIzMjE0MDIyMTIyMjIyMjIxMTA0MjIyMjIyMTMyMzEyMjI0MzAzMjMxMDMzMjIyMjM0MTIyMjMxMjEyMTEyMDE0MjEyMjMyMzIwMjIzMjE0MjIyMjMwMjIyMjIyMTI0MjMyMjMwMjIyMzIyMjI0MjEwMTIxMjExMzIyMjI0ADExMDIxMDAzMTIyMgAyMTAzADAxMjIxMAB0YXJhAGNvbXBhdGliaWxpdHkAcGFydG5lcl9tb29uAG1hdGNoaW5nX3JvbGUAYnJpZGUAZ3Jvb20Ac2NvcmVzAHZhcm5hAHZhc2h5YQA0MTEyMTQ0NDE0NDQyNDQ0AHlvbmkAbWFpdHJpADAxMjE2ODI4OgBnYW5hADY1MTY2MDAwNgBiaGFrb290AG5hZGkAZXhjZXB0aW9ucwBCaGFrb290IGV4Y2VwdGlvbiBjYW5kaWRhdGUATmFkaSBleGNlcHRpb24gY2FuZGlkYXRlAHByb2ZpbGUATXVodXJ0YSBDaGludGFtYW5pIHNlY29uZGFyeSB0YWJsZSB0cmFuc2NyaXB0aW9uOyBkaXJlY3Rpb25hbCBicmlkZS9ncm9vbTsgbm90IGEgbWFycmlhZ2UgcmVjb21tZW5kYXRpb24AbXVodXJ0YQBzdW5yaXNlAHN1bnNldAAANzE2NDUzMgBzdXBwbGllZCBtYXRoZW1hdGljYWwgZGF5bGlnaHQgYm91bmRhcmllcwB1bml0cwBsb2NhbCBtaW51dGVzIGFmdGVyIG1pZG5pZ2h0AHJhaHVfa2FsYW0AYWJoaWppdAB2YXJnYXMARDF8RDJ8RDN8RDR8RDd8RDl8RDEwfEQxMnxEMTZ8RDIwfEQyNHxEMjd8RDMwfEQ0MHxENDV8RDYwADF8MnwzfDR8N3w5fDEwfDEyfDE2fDIwfDI0fDI3fDMwfDQwfDQ1fDYwAGFzaHRha2F2YXJnYQBwcmFzdGFyYQBiaGlubmEAc2FydmEAZnJpZW5kc2hpcABuYXR1cmFsAHNlbGYAdGVtcG9yYXJ5AGNvbXBvdW5kAHNjaG9vbC1kZXBlbmRlbnQAZXhhbHRlZABkZWJpbGl0YXRlZABvd24Ab3RoZXIAcmVmZXJlbmNlAGVsaWdpYmxlAGFubnVhbF9zaWduAGFubnVhbF9sb3JkAGFubnVhbF9ldmlkZW5jZQB2ZXJzZQBwbGFuZXQAa2luZABzdXBwb3J0AGNoYWxsZW5nZQB0ZXh0X3ZhcmlhbnRfdW5yZXNvbHZlZABwbGFuZXRzAG11bHRpcGxlX2NoYWxsZW5naW5nX3BsYW5ldHMAdGhyZXNob2xkX3N0YXR1cwBjYW5kaWRhdGU7IG1hbnkgbm90IHF1YW50aWZpZWQAdmFyZ2FfZXZpZGVuY2UARDF8RDJ8RDN8RDl8RDEyfEQzMAAxfDJ8M3w5fDEyfDMwADAxMjU3PAA3NC4Ab2NjdXBhdGlvbgBhc3BlY3QAbG9yZF9mYWxsYmFjawBwcmltYXJ5AGxvcmRfY29udGFjdABwbGFuZXRfbmF0dXJlcwBlbXB0eXxzdXBwb3J0fGNoYWxsZW5nZXx1bmtub3dufGV4ZW1wdABwcmltYXJ5X2NvdW50cwBleGVtcHQAY291bnRfaW5kaWNhdGlvbgBtaXhlZF9vcl9uZXV0cmFsAHN0cmVuZ3RoX3N0YXR1cwBub3RfZmluYWwAcmluZ3MAc291cmNlAEJQSFMgNzQsIFNhbnNrcml0IHdpdG5lc3MgaHR0cHM6Ly9lbmpveWxlYXJuaW5nc2Fuc2tyaXQuY29tL3NjcmlwdHVyZXMvcGFyYXNoYXJhL2NoYXB0ZXItNzQvIDsgY29tcGFyaXNvbiBodHRwczovL3ZlZGljcHVwaWwuaW4vbGlicmFyeS9ib29rcy9icmloYXQtcGFyYXNoYXJhLWhvcmEtc2hhc3RyYS9jaGFwdGVyLTc0AHllYXIAYW5udWFsX2hvdXNlAGFwcGxpY2FibGUAbW9kZQBsYWduYV9vbmx5AHRocmVlX3JlZmVyZW5jZQBjYWxlbmRhcl9zdGF0dXMAYW5udWFsIGluZGV4IG9ubHk7IHNob3J0ZXIgcGVyaW9kcyBwcm92aXNpb25hbABpbnRlcnByZXRhdGlvbl9zdGF0dXMAdHJhZGl0aW9uYWwgZXZpZGVuY2UsIG5vdCBhIHByZWRpY3Rpb24AcmVjb25jaWxpYXRpb24AdmVyc2VzAHJlYXNvbgBjb21wYXJhYmxlIHN0cmVuZ3RoIGFuZCBBc2h0YWthdmFyZ2Egb3V0Y29tZSBub3QgZXN0YWJsaXNoZWQ7IG5vIGZhYnJpY2F0ZWQgcmFua2luZwBjbGFzc2ljYWxfc3VkYXJzaGFuYQByZWFkaW5ncwB0aGVtZQBJZGVudGl0eSBhbmQgc2VsZnxXZWFsdGggYW5kIGZhbWlseXxTa2lsbHMgYW5kIGluaXRpYXRpdmV8SG9tZSBhbmQgcHJvcGVydHl8RWR1Y2F0aW9uIGFuZCBjaGlsZHJlbnxTZXJ2aWNlIGFuZCBvYmxpZ2F0aW9uc3xQYXJ0bmVyc2hpcHxUcmFuc2Zvcm1hdGlvbiBhbmQgcmVzZWFyY2h8TGVhcm5pbmcgYW5kIGRoYXJtYXxDYXJlZXIgYW5kIHN0YW5kaW5nfEdhaW5zIGFuZCBuZXR3b3Jrc3xFeHBlbmRpdHVyZSBhbmQgcmVmbGVjdGlvbgAwMTIzNDU2Nzg5YWJjZGVmAGxvZ2ljYWxfb2NjdXBhbmN5X2JpdHMAc3RydWN0dXJhbF9hc3BlY3RfcHJvZmlsZQBleGlzdGluZyB3aG9sZS1zaWduIERyaXNodGksIG5vdCBkZWdyZWUgc3RyZW5ndGgAb2NjdXBpZWRfc2lnbl9tYXNrAHBhY2tlZF9vY2N1cGFuY3lfaGV4AHBhY2tlZF9hc3BlY3RvcnNfaGV4AGFzcGVjdG9yX3Nsb3RzAGxpZmVfeWVhcgBjeWNsZQBjb21wbGV0ZWRfYWdlAGFjdGl2ZV9zaWduAGNsYXNzaWNhbF9mYWxsYmFjawBhY3RpdmVfaG91c2VzAGZyYW1lX2F1ZGl0AGV4cGxpY2l0IHN1cHBsaWVkIG9mZnNldDsgY2xhc3NpY2FsIGZyYW1lIG5vdCBlc3RhYmxpc2hlZABvZmZzZXRfZGVncmVlcwBtYW51YWwAbGFoaXJpAExhZ25hIG9ubHkAYmlydGhfbG9uZ2l0dWRlcwB0cmFuc2l0X2xvbmdpdHVkZXMAZ3JhaGFfZGV0YWlscwBuYWtzaGF0cmEAbmF2YW1zYQB0cmFuc2l0AGRpZ25pdHkAY2hha3JhX2JpdG1hcABzaGFyZWQgc3RydWN0dXJhbCBtYXNrczsgbnVtZXJpY2FsIHJ1bGVzIHVuY2hhbmdlZABncmFoYV9vcmRlcgBvY2N1cGFuY3lfc2xvdHMAdGl0aGkAa2FyYW5hAEtpbXN0dWdobmEAU2hha3VuaXxDaGF0dXNocGFkYXxOYWdhAEJhdmF8QmFsYXZhfEthdWxhdmF8VGFpdGlsYXxHYXJhamF8VmFuaWphfFZpc2h0aQB5b2dhAHBhbmNoYW5nYQBzZWxlY3RlZF9wYW5jaGFuZ2EAdmFyYV9zdGF0dXMAc3VucmlzZSBjb252ZW50aW9uIHJlcXVpcmVzIHN1cHBsaWVkIHN1bnJpc2UAY2l2aWxfd2Vla2RheQBNb25kYXl8VHVlc2RheXxXZWRuZXNkYXl8VGh1cnNkYXl8RnJpZGF5fFNhdHVyZGF5fFN1bmRheQBzYWRlX3NhdGkAcmlzaW5nAHBlYWsAc2V0dGluZwBvdXRzaWRlAG15dGhvbG9neQBCaXJ0aCBub3Qgc3BlY2lmaWVkIGluIHRyYW5zY3JpcHRzOyB0ZWFjaGVyIG9mIEhhbnVtYW4gaW4gcG9wdWxhciBhY2NvdW50AEF0cmnigJlzIGxpZ2h0OyBkaXJlY3Rpb25hbCBnb2RkZXNzZXM7IEJyYWhtYSBQdXJhbmEAU2hpdmEgYW5kIEVhcnRoOyBhbHRlcm5hdGl2ZSBWYXJhaGEgYW5kIEVhcnRoAENoYW5kcmEgYW5kIFRhcmE7IFZpc2hudSBQdXJhbmEAVGVhY2hlciBvZiBEZXZhczsgYmlydGggbm90IHNwZWNpZmllZABUZWFjaGVyIG9mIEFzdXJhczsgYmlydGggbm90IHNwZWNpZmllZABTdXJ5YSBhbmQgQ2hoYXlhOyBNYXJrYW5kZXlhIFB1cmFuYQBTdmFyYmhhbnXigJlzIGltbW9ydGFsIGhlYWQgaW4gbGF0ZXIgdHJhZGl0aW9uAFN2YXJiaGFudeKAmXMgYm9keSBpbiBsYXRlciB0cmFkaXRpb24AYXl1cmRheWFfcmVzZWFyY2gAaGlzdG9yaWNhbCB0ZXh0dWFsIHN0dWR5IG9ubHkAcmVnaXN0cnkAaWQAQVkyLTAxAEJQSFMgNDMuOQBjb25kaXRpb24AQ29tYnVzdGlvbgBleGNlcHRpb24AVmVudXMgYW5kIFNhdHVybgB0ZXh0IHJldmlld2VkOyBudW1lcmljYWwgcmVkdWN0aW9ucyBub3QgaW50ZWdyYXRlZABBWTItMDIARW5lbXkgc2lnbgBSZXRyb2dyYWRlIHBsYWNlbWVudAB0ZXh0IHJldmlld2VkOyBvcmRlciBhbmQgZGlnbml0eSBkZXBlbmRlbmNpZXMgdW5yZXNvbHZlZABBWTItMDMAQlBIUyA0My4xMOKAkzExAFZpc2libGUtaGFsZiBwbGFjZW1lbnQAU2VwYXJhdGUgYmVuZWZpYyB0cmVhdG1lbnQAdGV4dCByZXZpZXdlZDsgZnVsbCBkZWR1Y3Rpb25zIHVucmVzb2x2ZWQAQVkyLTA0AEJQSFMgNDMuMjDigJMyMQBBbXNheXUgYWRqdXN0bWVudHMAT3duIHNpZ24sIGV4YWx0YXRpb24sIG93biBkaXZpc2lvbnMAdGV4dCByZXZpZXdlZDsgZnVsbCBhcml0aG1ldGljIGFuZCBwcmVjZWRlbmNlIHVucmVzb2x2ZWQAQVkyLTA1AEJQSFMgNDQuMuKAkzUAU2Vjb25kIGFuZCBzZXZlbnRoIGhvdXNlIHJlbGF0aW9uc2hpcHMAQ29udGV4dHVhbCBwbGFuZXRhcnkgY2xhc3NpZmljYXRpb24AZG9jdW1lbnRlZDsgbm8gZmF0YWwtZXZlbnQgaW5mZXJlbmNlAEFZMi0wNgBCUEhTIDQ0LjEw4oCTMTQASGlzdG9yaWNhbCBjYXRlZ29yeSBib3VuZGFyaWVzAEVuZ2xpc2ggd2l0bmVzc2VzIGRpZmZlciBvbiBzaG9ydC1saWZlIHRocmVzaG9sZAB2YXJpYW50IHVucmVzb2x2ZWQAaW5kaXZpZHVhbF9saWZlc3BhbgBkZWF0aF9kYXRlAGFjY2lkZW50X2NhdXNlAGVtcGlyaWNhbF92YWxpZGF0aW9uAG5vdCBlc3RhYmxpc2hlZABzdHJlbmd0aF9yZXNlYXJjaF9heTMAY29uZGl0aW9uYWwgbWF0aGVtYXRpY2FsIHN0cmVuZ3RoIGtlcm5lbHM7IG5vIG1vcnRhbGl0eSBpbmZlcmVuY2UAYXZhaWxhYmxlAGthbGFfbG9yZHMAaG9yYV9sb3JkAGNoZXNodGFfYW5nbGUAb3JkaW5hcnlfYXNwZWN0AGRyaWtfZnJvbV9zdXBwbGllZABiaGF2YV9mcm9tX3N1cHBsaWVkAHRvdGFsX3N0cmVuZ3RoAHRocmVzaG9sZHMAY29tcGxldGVfc2hhZGJhbGEAQVkzLTA1AEJQSFMgNDMuOeKAkzIxAEhhcmFuYSBvcmRlciBhbmQgY29tcGV0aW5nIGV4Y2VwdGlvbnMgbm90IHJlc29sdmVkOyBkb2N1bWVudGFyeSBvbmx5AEFZMy0wNgBCUEhTIDQ0OyBCYWRoYWthIGxhdGVyIHByb2ZpbGUATm8gbmV3IHByaW1hcnktc291cmNlIEJhZGhha2EgdmVyaWZpY2F0aW9uOyBubyBvdXRjb21lIGxhYmVscwBBWTMtMDcAQlBIUyBEMwBHZW9tZXRyeSBvbmx5OyBpbnRlcnByZXRpdmUgY29ycHVzIG5vdCByZWNvbnN0cnVjdGVkAEFZMy0wOABCUEhTIDI3LjIy4oCTMjMATW90aW9uLWNhdGVnb3J5IHRyYW5zbGF0aW9ucyBkaXNhZ3JlZTsgbm8gYXV0b21hdGljIHZlbG9jaXR5IGNsYXNzaWZpY2F0aW9uAEFZMy0wOQB2YWxpZGF0aW9uIHByb3RvY29sAFN5bnRoZXRpYyBzdWJqZWN0LWxldmVsIGNoZWNrcyBvbmx5OyBubyBoaXN0b3JpY2FsIGRhdGFzZXQAaGlzdG9yaWNhbF92YWxpZGF0aW9uAG15dGhvbG9neV9zb3VyY2VzAGFjY291bnQAVml2YXN2YW4gYW1vbmcgQWRpdGnigJlzIHNvbnMAQmhhZ2F2YXRhIFB1cmFuYSA2LjYuMzkAdXJsAGh0dHBzOi8vd3d3Lndpc2RvbWxpYi5vcmcvaGluZHVpc20vYm9vay90aGUtYmhhZ2F2YXRhLXB1cmFuYS9kL2RvYzExMjcxNTAuaHRtbABBbmdpcmFzIGFuZCBTaHJhZGRoYTsgYWx0ZXJuYXRpdmUgbWF0ZXJuYWwgdHJhZGl0aW9uIFN1cnVwYQBCaGFnYXZhdGEgUHVyYW5hIDQuMS4zNOKAkzM1OyBCcmFobWFuZGEgUHVyYW5hIGdlbmVhbG9neQBodHRwczovL3d3dy53aXNkb21saWIub3JnL2hpbmR1aXNtL2Jvb2svdGhlLWJoYWdhdmF0YS1wdXJhbmEvZC9kb2MxMTI3MDg1Lmh0bWwAdmFyaWFudF91cmwAaHR0cHM6Ly93d3cud2lzZG9tbGliLm9yZy9oaW5kdWlzbS9ib29rL3RoZS1icmFobWFuZGEtcHVyYW5hL2QvZG9jMzYyODU4Lmh0bWwAU2h1a3JhIGluIEJocmlndeKAmXMgbGluZWFnZTsgdmFyaWFudCBnZW5lYWxvZ2llcyBmb3IgVXNoYW5hcwBNYWhhYmhhcmF0YSBzZWN0aW9uIExYWFhWOyBXaWxzb24gVmlzaG51IFB1cmFuYSBjb21tZW50YXJ5IEkuMTAAaHR0cHM6Ly93d3cud2lzZG9tbGliLm9yZy9oaW5kdWlzbS9ib29rL3RoZS1tYWhhYmhhcmF0YS1tb2hhbi9kL2RvYzgyNjQxMC5odG1sAGh0dHBzOi8vd3d3Lndpc2RvbWxpYi5vcmcvaGluZHVpc20vYm9vay92aXNobnUtcHVyYW5hLXdpbHNvbi9kL2RvYzExNTk0Ni5odG1sAFZpcHJhY2hpdHRpIGFuZCBTaW1oaWthOyBkaXN0aW5jdCBmcm9tIHRoZSBsYXRlciBzZXZlcmVkLWhlYWQgYWNjb3VudABCaGFnYXZhdGEgUHVyYW5hIDYuNi4zNwBjb25kaXRpb25hbCBrZXJuZWwgb25seTsgbm8gYXV0b21hdGljIGZpbmFsIGp1ZGdtZW50AEdhZGF8U2FrYXRhfFZpaGFnYXxTaHJpbmdhdGFrYXxIYWxhfEthbWFsYXxWYXBpfENoYWtyYXxTYW11ZHJhfEFyZGhhY2hhbmRyYXxZdXBhfFNoYXJhfFNoYWt0aXxEYW5kYXxOYXVrYXxLdXRhfENoYXRyYXxDaGFwYXxNYWxhfFNhcnBhfFZhanJhfFlhdmF8UmFqanV8TXVzYWxhfE5hbGF8R29sYXxZdWdhfFNodWxhfEtlZGFyYXxQYXNoYXxEYW1hfFZlZW5hAG1hc3Rlcl9jb25kaXRpb25hbABha3JpdGkAZXhhY3Qgb2NjdXBpZWQgc2lnbiBzZXRzOyBnZW9tZXRyaWMgY2FuZGlkYXRlcyBvbmx5AGF5YW5hAG5leHRfY2xhc3NpY2FsAGNhbmRpZGF0ZXMAc3BlY2lhbF9tYXRjaGVzAGNhbmRpZGF0ZQBjYW5kaWRhdGUgZXhhY3Qgb2NjdXBhbmN5OyBleGNsdXNpdmUgRGFsYTsgY29uanVuY3RpdmUgVmFqcmEvWWF2YTsgbm90IGZpbmFsIHByZWNlZGVuY2UAbG9yZF92ZXJzZV9pbmRleABvd25lZF9ob3VzZQBvY2N1cGllZF9ob3VzZQBzaGFkYmFsYV90b3RhbABjYW5kaWRhdGUgcGF0dGVybnMgYW5kIHZlcnNlIGxvY2F0b3JzOyBub3QgZnVsbCBpbnRlcnByZXRhdGlvbgBtYW5nYWxfcHJvZmlsZXMAZm91cl9ob3VzZV9wbGFjZW1lbnQAYmVuZWZpY19zdXBwb3J0X2NhbmRpZGF0ZXMAbW9kZXJuX2ZsYWdzAHF1YWxpZmljYXRpb24AcGFydGlhbDsgYmVuZWZpYyBjbGFzc2lmaWNhdGlvbiBhbmQgc291cmNlIHZhcmlhbnRzIHVucmVzb2x2ZWQAZGFzaGEAdWNoY2hhAG5haXNhcmdpa2EANzYyMzQ1MQB0b3RhbF9zaGFkYmFsYQBrZW5kcmFkaV93aG9sZV9zaWduX2NhbmRpZGF0ZQBvamF5dWdtYQBkcmVra2FuYV9zYW5za3JpdF8yN182ADAyMDEwMjEAcGFrc2hhX2Jhc2UAcGFrc2hhX21vb25fZG91YmxpbmdfdmFyaWFudABzdHJlbmd0aF9jb21wb25lbnRzAHBha3NoYV9hbmd1bGFyX2tlcm5lbABhcnVkaGEAcmFzaGlfZHJpc2h0aQBleGNoYW5nZV9ldmlkZW5jZQBsb3JkcwBleGNoYW5nZQBhcmdhbGFfY291bnRzAEgyfEg0fEgxMXxINQAyfDR8MTF8NQAxMzo0AG9ic3RydWN0aW9uADs5MjgAbHVuYXJfeW9nYQBmb3JtYXRpb24AS2VtYWRydW1hfFN1bmFwaGF8QW5hcGhhfER1cnVkaHVyYQBleGNlcHRpb25fY2FuZGlkYXRlcwBNb29uIGFuZ3VsYXIgZnJvbSBMYWduYQBNb29uIGNvbmp1bmN0aW9uAFBsYW5ldCBhbmd1bGFyIGZyb20gTW9vbgBQaGFsYWRpcGlrYSA2LjUgY2FuZGlkYXRlOyBmaXZlIG5vbi1sdW1pbmFyeSB2aXNpYmxlIHBsYW5ldHMAa2FyYWthcwB1bnJlc29sdmVkIHRpZQBzZXZlbi1wbGFuZXQgcHJvZmlsZQByb2xlcwBBdG1hfEFtYXR5YXxCaHJhdHJpfE1hdHJpfFB1dHJhfEpuYXRpfERhcmEAcmVkdWN0aW9ucwAwMTI4OQA3NjU7OgBzdWJkaXZpc2lvbl9jYW5kaWRhdGUAYW5udWFsAG1vbnRobHkAc2hvcnQAZ2hhdGlfc3RhdHVzAHVucmVzb2x2ZWQ7IDEyIHggMC4yICE9IDIuNSBkYXlzAGlkZWFsaXplZCAzNjAtZGF5OyAzMC1kYXkgbW9udGg7IDIuNS1kYXkgc3ViZGl2aXNpb24AZ2hhdGlfYXVkaXQAcGFyZW50X2doYXRpcwBzcGVjaWZpZWRfY2hpbGRfZ2hhdGlzAHR3ZWx2ZV9jaGlsZHJlbl9naGF0aXMAdW5hbGxvY2F0ZWRfZ2hhdGlzAGVxdWFsX2NoaWxkX2doYXRpcwAyNS8yAHVucmVzb2x2ZWQ7IG5vIGFjdGl2ZSBnaGF0aSByZXN1bHQAaW5wdXRfc3RhdHVzAGV4cGVyaW1lbnRhbCBjbGFzc2ljYWwgbG9uZ2l0dWRlICsgbW9kZXJuIGdlb21ldHJpYyBMYWduYSB3aXRoIHN1cHBsaWVkIGZyYW1lIG9mZnNldDsgbm90IHZhbGlkYXRlZCB1bmlmaWVkIGZyYW1lAGludGVycHJldGF0aW9uX3BvbGljeQBpbmRlcGVuZGVudCBmaW5kaW5nczsgbm8gaW52ZW50ZWQgcHJlY2VkZW5jZSBvciBwcm9iYWJpbGl0eQByZWFkaW5nX3BvbGljeQBzZXBhcmF0ZSBzdHJ1Y3R1cmFsIGV2aWRlbmNlOyBubyB1bml2ZXJzYWwgcHJlY2VkZW5jZSwgcHJvYmFiaWxpdHkgb3IgcHJlZGljdGlvbjsgZmFsbGJhY2sgZmxhZyByZXRhaW5lZABmcm96ZW5fY29udHJhY3QAaXRlcmF0aW9uAFNDLUkwMQBob3VzZXNfcGVyX3JpbmcAYW5udWFsX2N5Y2xlX3llYXJzAGNhbGN1bGF0aW9uX21vZGUAaW5kZXBlbmRlbnQgbWF0aGVtYXRpY2FsIGNhbmRpZGF0ZQBsaXZlX29ic2VydmF0aW9ucwBleGNsdWRlZABzY2hlZHVsZXIAbm9uZQBTdHJ1Y3R1cmFsIGNvbnRyYWN0IG9ubHk7IG5vdCBjbGFzc2ljYWwgYWNjdXJhY3kgY2VydGlmaWNhdGlvbgBpbml0aWF0aXZlfHNjaG9sYXJzaGlwfHJlc291cmNlc3xmYW1pbHl8cmVjb2duaXRpb258cml2YWxyeXxwYXJ0bmVyc2hpcHxzY2hvbGFyc2hpcHxkZXZvdGlvbnxjYXJlZXJ8Z2FpbnN8c3BlbmRpbmd8ZmFtaWx5fHJlc291cmNlc3xjb3VyYWdlfHByb3BlcnR5fGVhcm5pbmdzfHJpdmFscnl8cHJvZmVzc2lvbnxwcm9wZXJ0eXxkaWxpZ2VuY2V8cmVjb2duaXRpb258Z2FpbnN8c3BlbmRpbmd8aW5pdGlhdGl2ZXxlZmZvcnR8c2libGluZ3N8cmVzb3VyY2VzfGZhbWlseXxyaXZhbHJ5fHNlcnZpY2V8ZW1wbG95bWVudHxwYXJ0bmVyc2hpcHxlYXJuaW5nc3xjb21tZXJjZXxzcGVuZGluZ3xwcm9wZXJ0eXxyZXNvdXJjZXN8Y2hhcml0eXxhZG1pbmlzdHJhdGlvbnxlYXJuaW5nc3xpbmRlcGVuZGVuY2V8ZWR1Y2F0aW9ufGNvbWZvcnRzfGRldm90aW9ufHJlY29nbml0aW9ufGNoYXJpdHl8Y29tZm9ydHN8ZWR1Y2F0aW9ufHJlc291cmNlc3xzaWJsaW5nc3xsZWFybmluZ3xmcmllbmRzaGlwfGZhbWlseXxzZXJ2aWNlfGZhbWlseXxhdXRob3JzaGlwfHJlY29nbml0aW9ufGF1dGhvcnNoaXB8ZmFtaWx5fHJlY29nbml0aW9ufGNvbW11bmljYXRpb258cml2YWxyeXxyZXNvdXJjZXN8ZmluYW5jZXN8a2luc2hpcHxyZWNvZ25pdGlvbnxyaXZhbHJ5fGNvbW1lcmNlfGNvbW11bmljYXRpb258Z2FpbnN8c3BlbmRpbmd8c2tpbGxzfHJlc291cmNlc3xmYW1pbHl8aW50ZWdyaXR5fHJlc291cmNlc3xjb25mbGljdHxza2lsbHN8cGFydG5lcnNoaXB8ZW50ZXJwcmlzZXxkZXZvdGlvbnxyZXNvdXJjZXN8c3BlbmRpbmd8YmVsaWVmc3xyZXNvdXJjZXN8c2libGluZ3N8cHJvcGVydHl8cmVzb3VyY2VzfGNvbXBldGl0aW9ufGJ1c2luZXNzfGxvbmdldml0eXxiZWxpZWZzfGxpdmVsaWhvb2R8cmVzb3VyY2VzfHNwZW5kaW5nfHJlY29nbml0aW9ufHNjaG9sYXJzaGlwfHNpYmxpbmdzfHByb3BlcnR5fGxlYXJuaW5nfHJpdmFscnl8cGFydG5lcnNoaXB8cmVzb3VyY2VzfGZvcnR1bmV8bGVhZGVyc2hpcHxnYWluc3xob3NwaXRhbGl0eXxsZWFybmluZyBhbmQgcmVjb2duaXRpb258cmVzb3VyY2VzIGFuZCByZWNvZ25pdGlvbnxpbml0aWF0aXZlIGFuZCBjb21tdW5pY2F0aW9ufHByb3BlcnR5IGFuZCBmYW1pbHkgZHV0aWVzfGxlYXJuaW5nIGFuZCByZXNvdXJjZXN8Y29tcGV0aXRpb24gYW5kIGZpbmFuY2lhbCBjb25zdHJhaW50c3xwYXJ0bmVyc2hpcCBhbmQgY29tbXVuaWNhdGlvbnxpbnRlcnJ1cHRpb24gb2YgYWN0aXZpdHl8c3RhbmRpbmcgYW5kIHJlc291cmNlc3xza2lsbCBhbmQgaW50ZWdyaXR5fHJlc291cmNlcyBhbmQgc2F0aXNmYWN0aW9ufGV4cGVuc2VzIGFuZCBjb25jZXJuc3xnYWluc3xyZXNvdXJjZXN8c2tpbGxzfHByb3BlcnR5fGVkdWNhdGlvbnx0cmF2ZWx8cGFydG5lcnNoaXB8c2V0YmFja3N8cmVjb2duaXRpb258c3RhbmRpbmd8Z2FpbnN8Y2hhcml0eXxzcGVuZGluZ3xzcGVlY2h8c2libGluZ3N8cHJvcGVydHl8cGlsZ3JpbWFnZXxjb25mbGljdHxzcGVuZGluZ3xnYWluc3xyZWxhdGlvbnNoaXBzfGV4cGVuZGl0dXJlfHJlc291cmNlc3xleHBlbmRpdHVyZQBodHRwczovL2RpdnlhY2hhZGhhdmEuY29tL2VuL3NhbmF0YW4tc2FoaXR5YS9icGhzLWNoYXB0ZXItMjQtZWZmZWN0cy1vZi10aGUtYmhhdmEtbG9yZHMAcjNfY2xhc3NpY2FsAGZ1bmN0aW9uYWwAQlBIUyAzNC4xOeKAkzIyfEJQSFMgMzQuMjPigJMyNHxCUEhTIDM0LjI14oCTMjZ8QlBIUyAzNC4yN+KAkzI4fEJQSFMgMzQuMjnigJMzMHxCUEhTIDM0LjMx4oCTMzJ8QlBIUyAzNC4zM+KAkzM0fEJQSFMgMzQuMzXigJMzNnxCUEhTIDM0LjM34oCTMzh8QlBIUyAzNC4zOeKAkzQwfEJQSFMgMzQuNDHigJM0MnxCUEhTIDM0LjQz4oCTNDQAZXhwbGljaXQgbGFiZWxzIG9ubHk7IGFzc29jaWF0aW9uIHF1YWxpZmljYXRpb25zIGFuZCBvdGhlciBlZGl0aW9ucyBwZW5kaW5nAGNsYXNzaWZpY2F0aW9uAHVuc3BlY2lmaWVkfHN1cHBvcnR8Y2hhbGxlbmdlfG5ldXRyYWx8Y29udGV4dHVhbAAxMDQyMTIyMTIwMjIyMTIwMjAyMTAwMTEyMTIwMTAxMjEyMjAyMjEyMTAyMDIxMjMxMDEzMjEyMjEwMTAzMjAzMjIxMjEwMDIyNDIxMTIxMTIwMjIAdmVkaGEAUGhhbGFkaXBpa2EgMjYuM+KAkzgsIHNldmVuIHZpc2libGUgZ3JhaGFzIG9ubHk7IFZlbnVzIG9yZGVyaW5nIGFzIGluIFNhc3RyaSBPQ1IsIHVucmVzb2x2ZWQgYWx0ZXJuYXRlIG9yZGVyaW5nAHJlc3VsdHMAMDA5MDA8MDAwNDUwNTA5MDA8MjAwNDgwMDA8MDA5MDAwMDUwMDUwMzA5MDEwODwwMDwwMDQwMzA6MDgwODcxOjkwMDU7MDM2MDA8MDA5MDAwMDUwAHZlZGhhX2hvdXNlADYzOTE5OTAAYmxvY2tlcnMAbm90X2xpc3RlZABvYnN0cnVjdGVkAHVub2JzdHJ1Y3RlZABtb29sYXRyaWtvbmEANDEwNTg2OgAwMzA/MDAwAEROPEQ6P0QAcjRfY2xhc3NpY2FsAGNhcmVlcl9sb3JkAHBhcnRpYWwgdHJhZGl0aW9uYWwgdGhlbWU7IG5vdCBwcmVkaWN0aW9uOyBzdHJlbmd0aCB1bnJlc29sdmVkAGdoYXRpX3Byb2ZpbGVzAGxpdGVyYWxfMTJfZ2hhdGkAY2hpbGRyZW4AYWxsb2NhdGVkAHJlc2lkdWFsAGVxdWFsX3BhcnRpdGlvbgBjaGlsZF9naGF0aXMAbWF0aGVtYXRpY2FsIGFsdGVybmF0aXZlLCBub3QgdmVyaWZpZWQgdGV4dHVhbCByZWFkaW5nAGFjdGl2ZV92aWRhc2hhAHI1X2hvdXNlX2xvcmRfdGhlbWVzAGNyb3NzX3JlZmVyZW5jZQBodHRwczovL25pdGhpbnBhbGFsLmNvbS9ncmFudGhhbGF5YS9ob3Jhc2hhc3RyYS8yNABxdWFsaWZpY2F0aW9uX3JlcXVpcmVkAGV4cGxpY2l0X2NvbmRpdGlvbl9mbGFnADAwMDAwMTEwMDAwMTAwMTEwMTEwMDAwMDAwMDAxMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAxMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDExMDExMTAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMABwYXJ0aWFsIHRoZW1hdGljIGluZGV4LCBub3QgZnVsbCBpbnRlcnByZXRhdGlvbgByNl9zdHJlbmd0aF9ldmlkZW5jZQBodHRwczovL2Vuam95bGVhcm5pbmdzYW5za3JpdC5jb20vc2NyaXB0dXJlcy9wYXJhc2hhcmEvY2hhcHRlci0yNi8AaHR0cHM6Ly92ZWRpY3B1cGlsLmluL2xpYnJhcnkvYm9va3MvYnJpaGF0LXBhcmFzaGFyYS1ob3JhLXNoYXN0cmEvY2hhcHRlci0yNgBFeGFjdCB0ZXh0dWFsIGJvdW5kYXJ5IGNvbnZlbnRpb25zIGFuZCBNYXJzIHNwZWNpYWwgcnVsZSB2YXJpYW50IHVucmVzb2x2ZWQARGlyZWN0aW9uYWwgc3RyZW5ndGggcmVxdWlyZXMgdmFsaWRhdGVkIGFuZ3VsYXIgaG91c2UgY3VzcHM7IG5vdCBpbmZlcnJlZCBmcm9tIHNpZ24gaW5kaWNlcwBCUEhTIDI2LjbigJMxMiBjYW5kaWRhdGUsIGhhbGYtb3BlbiBzaWduIGludGVydmFsczsgc3VwcGxpZWQgbmF0YWwgbG9uZ2l0dWRlIGZyYW1lIHJlbWFpbnMgcHJvdmlzaW9uYWwAYXNwZWN0X21hdHJpeABkcmlrX2NhbmRpZGF0ZQBwYWtzaGFfbGl0ZXJhbF8yN18xMF8xMQBkaWdfYmFsYQByZWFkaW5nX2V2aWRlbmNlAHBhcnRpYWwATmF0aXZlIGNoYXJ0IHJ1bGVzLCBob3VzZSBldmlkZW5jZSBhbmQgUjMgdGhyb3VnaCBSNiBjYW5kaWRhdGUgY2FsY3VsYXRpb25zLiBTcGVjaWFsaXplZCBwZW5kaW5nIG1vZHVsZXMgYXJlIGV4Y2x1ZGVkLgBzb3VyY2VfYXV0aGVudGljYXRpb25fY29tcGxldGUAY2hha3JhX2NvbmNlcHRzAHNlbGVjdGVkX3V0YwBlbGFwc2VkX2RheXMAcmVmZXJlbmNlcwBjbGFzc2ljYWxfZWxpZ2libGUAY3ljbGVfeWVhcgBzaWduX2FsaWduZWQAc2FtZV9ob3VzZQBzaWducwBwYWRhX3RyYW5zaXQAcGFkYV9uYXRhbABsb3dlcl9kZWdyZWUAdXBwZXJfZGVncmVlAGdyYWhhX2hvdXNlX3ZlY3RvcnMAZGFzaGFfbG9yZHMAY29uY2VwdHMAa3JpeWEAdGhlb2xvZ2ljYWwAbWVhbmluZwBBY3RpdmUgZGl2aW5lIHBvd2VyIGFzc29jaWF0ZWQgd2l0aCBTdWRhcnNoYW5hOyBub3QgYSBwcm9jZXNzaW5nLXNwZWVkIGZvcm11bGEuAGxvY2F0b3IAQWhpcmJ1ZGhueWEgU2FtaGl0YSBjaC4gMzsgU2NocmFkZXIgb3ZlcnZpZXcgcHAuIDEwMuKAkzEwMwBydW50aW1lX3J1bGUAYmh1dGkATWFuaWZlc3RhdGlvbiBvciBtYXRlcmlhbCBhc3BlY3Qgb2YgZGl2aW5lIHBvd2VyLgBBaGlyYnVkaG55YSBTYW1oaXRhIGNoLiAzAHdoZWVsAGRpc3RpbmN0IHRleHR1YWwgdHJhZGl0aW9uAFNjaHJhZGVyIGRlc2NyaWJlcyBhIHR3ZWx2ZS1zcG9rZWQgZ3JlYXQgd2hlZWwgYW1vbmcgbXVsdGlwbGUgY29zbW9sb2dpY2FsIHdoZWVscy4gVGhpcyBpcyBub3QgYSBwcmVzY3JpcHRpb24gdG8gbW9kaWZ5IHRoZSBhc3Ryb2xvZ2ljYWwgY2hhcnQuAFNjaHJhZGVyIG92ZXJ2aWV3IHBwLiAxMDXigJMxMDYATjEwOF9ibGFkZXMAMTA4X2JsYWRlcwB1bnZlcmlmaWVkAE5vIHN1cHBvcnRpbmcgcGFzc2FnZSBsb2NhdGVkIGluIHRoZSBtYXRlcmlhbCByZXZpZXdlZDsgbm90IGFkbWl0dGVkIGFzIGEgcnVsZS4AQVNfVEVYVABodHRwczovL2luZGlrZS5vcmcvcHJhbWFuYS9pbi5zYW1wcmFkYXlhLnZhaXNuYXZhLnBhbmNhcmF0cmEuc2FtaGl0YS5kaXZ5YXNhbWhpdGEuYWhpcmJ1ZGhueWEAQVNfU1RVRFkAaHR0cHM6Ly9qbmFuYWxheWEua2FpbGFzYS5haS9ib29rcy9haGlyYnVkaG55YS1zYW1oaXRhLWFkeWFyLXBhcnQtMy9jaGFwdGVyLTEtYWhpcmJ1ZGhueWEtc2FtaGl0YS1hZHlhci1wYXJ0LTMAQVNfVFJBTlNMQVRJT04AaHR0cHM6Ly8xMjNkZXRhLmNvbS9kb2N1bWVudC9xbzU2azUweS0lRTUlQUYlODYlRTYlOTUlOTklRTYlOTYlODclRTUlOEMlOTZWb2wxOTlObzE2ODQlRTYlOUQlQkUlRTUlOEUlOUYlRTUlODUlODklRTYlQjMlOTVDSEFQVEVSU09OUEFOQ0FSQVRSQVRIRU9MT0dZSU5USEVBSElSQlVESE5ZQVNBTUhJVEEyUEwxNkw3Lmh0bWwAQlBIUzc0AGh0dHBzOi8vbml0aGlucGFsYWwuY29tL2dyYW50aGFsYXlhL2hvcmFzaGFzdHJhLzc0AE1hdGhlbWF0aWNhbCBzeW5jaHJvbml6YXRpb24gb2YgZXhpc3RpbmcgY2FuZGlkYXRlIGlucHV0czsgbm8gbmV3IHByZWRpY3RpdmUgcnVsZXMuAGxvcmRzaGlwAGtlbmRyYQB0cmlrb25hAGdyb3d0aF9jaGFsbGVuZ2UAZHVzdGhhbmEAZWlnaHRoX2xvcmRfbHVtaW5hcnlfZXhjZXB0aW9uAGRpc3RpbmN0X2tlbmRyYV90cmlrb25hAG5vbl9sYWduYV9rZW5kcmFfdHJpa29uYQBuYXR1cmUAb3duZWRfaG91c2VzAGRpc3Bvc2l0b3IAdmFyZ2FfZGlnbml0eQByb3dzADEyMzc5PE4AMDEyNDU3PABjb21wb3VuZF9uYXRhbABjYW5kaWRhdGVfd2VpZ2h0ADI0Oj9EAE1vb2xhdHJpa29uYSBhbmQgZGl2aXNpb25hbCBmcmllbmRzaGlwIGNvbnZlbnRpb24gbm90IGZpbmFsaXplZABhc2h0YWthdmFyZ2FfdHJhbnNpdF9sb29rdXAAdHJhbnNpdF9zaWduAG93bl9iaGlubmFfcG9pbnRzAHNhcnZhX3BvaW50cwBpbnRlcnByZXRhdGlvbgBjbGFzc2ljYWw4AEJQSFMgMy4xMSBodHRwczovL3ZlZGljYXN0cm9ndWlkZS5ibG9nc3BvdC5jb20vMjAxMi8wOC9icmloYXQtcGFyYXNoYXJhLWhvcmEtc2FzaHRyYS1jaGFwdGVyLTMuaHRtbABzdHJlbmd0aABCUEhTIDI3LjItNiwxMC0xMSBodHRwczovL2Vuam95bGVhcm5pbmdzYW5za3JpdC5jb20vc2NyaXB0dXJlcy9wYXJhc2hhcmEvY2hhcHRlci0yNy8gOyBudW1lcmljYWwgcHJvZmlsZSBodHRwczovL2JhcmJhcmFwaWphbi5jb20vYnBhL0dyYWhhL2JhbGFfQlBIU19jaDI3X1N0cmVuZ3RoV2VpZ2h0cy5odG0AQlBIUyAzNC4yLTEyIGh0dHBzOi8vc2Fuc2tyaXRkb2N1bWVudHMub3JnL2RvY196X21pc2Nfc29jaW9sb2d5X2FzdHJvbG9neS9ob3JhYXNoYWFzdHJhRW5nMzQtNDUuaHRtbABCUEhTIDM1LjcsMTYtMTc7IDM2LjMtNiBodHRwczovL3NhbnNrcml0ZG9jdW1lbnRzLm9yZy9kb2Nfel9taXNjX3NvY2lvbG9neV9hc3Ryb2xvZ3kvaG9yYWFzaGFhc3RyYUVuZzM0LTQ1Lmh0bWwAQlBIUyBnZW5lcmFsIGRhc2hhIGVmZmVjdHMsIHRyYW5zY3JpcHQgYW5kIGh0dHBzOi8vdmVkaWMtYXN0cm8uczMuYW1hem9uYXdzLmNvbS9ib29rcy9iaHJpaGF0X3BhcmFzYXJhX2hvcmFfc2hhc3RyYS5wZGYAc3VkYXJzaGFuYV9jYW5kaWRhdGUAZmluYWxfanVkZ21lbnQAcGFydGlhbCBzb3VyY2UgcHJvZmlsZXM7IG5vIHVuaXZlcnNhbCBwcmVjZWRlbmNlAGZvcmVjYXN0X2RhdGVzAGZpbmUAd2l0aGhlbGQAZXhwZXJpbWVudGFsIHNpZ24gc3ViZGl2aXNpb24Ad2luZG93cwBvdmVybGFwAGthbGFjaGFrcmEAdGltZWxpbmUAbW9vbnxlbGFwc2VkfHBvbGljeXxrYWxhX3BvbGljeXxsYWduYXxiaXJ0aHxzZWxlY3RlZHxsYXRpdHVkZXxsb25naXR1ZGV8dmFyaWFudHxwYXJ0bmVyX21vb258bWF0Y2hpbmdfcm9sZXxzdW5yaXNlfHN1bnNldHxvZmZzZXR8ZnJhY3Rpb25fZGlnaXRzfG92ZXJ2aWV3fGJwaHNfaW50ZWdyYXRlZABtZXRob2R8ZWxhcHNlZHx0b3RhbABTdW58TW9vbnxNYXJzfE1lcmN1cnl8SnVwaXRlcnxWZW51c3xTYXR1cm58UmFodXxLZXR1AG1ldGhvZHxkZWdyZWVzfGVwb2NofHByZWNlc3Npb258bnV0YXRpb24AZGVncmVlcwA="), c => c.charCodeAt(0)))
async function localChart(payload) {
  const result = JSON.parse((await localEngine).request(JSON.stringify(payload)))
  if (result.error) throw Error(result.error)
  return result
}

;
const $ = (id) => document.getElementById(id),
  f = $('f')
let data
let previewYear
const themes = [
  'Identity and self',
  'Wealth and family',
  'Skills and initiative',
  'Home and property',
  'Education and children',
  'Service and obligations',
  'Partnership',
  'Transformation and research',
  'Learning and dharma',
  'Career and standing',
  'Gains and networks',
  'Expenditure and reflection',
]
const signs =
  'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(
    ' '
  )
function num(v) {
  let x = String(v).split('/')
  return Number(x[0]) / (x.length === 2 ? Number(x[1]) : 1)
}
function pt(r, a) {
  return [300 + r * Math.cos((a * Math.PI) / 180), 300 + r * Math.sin((a * Math.PI) / 180)]
}
function draw() {
  if (!data) return
  let s = ''
  const R = [45, 125, 205, 285],
    h = ((previewYear - 1) % 12) + 1,
    activeSign = (data.chakra_bitmap.natal.anchors[0] + h - 1) % 12,
    read = []
  const bm = data.chakra_bitmap
  const decode = (mask) => bm.natal.graha_order.filter((p, i) => mask & (1 << i))
  $('preview_status').textContent =
    'Natal annual preview: year ' +
    previewYear +
    '. Transit, Dasha and other date-based module results remain at ' +
    data.chakra_concepts.selected_utc +
    '. Use recalculate to update them.'
  for (let j = 0; j < 3; j++) {
    let ring = data.rings[j]
    for (let i = 0; i < 12; i++) {
      let c = ring[i],
        a = i * 30 - 105,
        b = a + 30,
        active = $('mode').value === 'sign' ? i === activeSign : c.house === h
      let r = R[j],
        q = R[j + 1]
      s += `<path d="M${pt(r, a)} L${pt(q, a)} A${q} ${q} 0 0 1 ${pt(q, b)} L${pt(r, b)} A${r} ${r} 0 0 0 ${pt(r, a)} Z" fill="${active ? '#efd08a' : ['#e2ebf8', '#e3eee5', '#f8edda'][j]}" stroke="#aab3b6"/>`
      let [x, y] = pt((r + q) / 2, a + 15)
      let names = []
      if ($('display').value !== 'transit')
        names.push(...decode(bm.natal.occupancy_slots[i]).map((p) => p.slice(0, 2)))
      if ($('display').value !== 'natal')
        names.push(...decode(bm.transit.occupancy_slots[i]).map((p) => 'T' + p.slice(0, 2)))
      s += `<text x="${x}" y="${y - 8}" text-anchor="middle" font-size="12">${signs[i].slice(0, 3)} H${c.house}</text>`
      for (let k = 0; k < names.length; k += 3)
        s += `<text x="${x}" y="${y + 8 + k * 4}" text-anchor="middle" font-size="10">${names.slice(k, k + 3).join(' ')}</text>`
      if (active)
        read.push(
          `${['Lagna', 'Chandra', 'Surya'][j]}: ${signs[i]} H${c.house}, lord ${c.lord}, occupants ${c.occupants.join(', ') || 'none'}, aspects ${c.aspectors.join(', ') || 'none'}`
        )
    }
  }
  $('wheel').innerHTML =
    s + `<text x="300" y="305" text-anchor="middle" font-size="24">${$('slider').value}</text>`
  $('reading').textContent =
    read.join('\n') +
    (data.classical_fallback ? '\nClassical Lagna fallback candidate applies.' : '')
  $('themes').replaceChildren()
  for (const [j, r] of data.classical_sudarshana.rings.entries()) {
    const target = $('mode').value === 'sign' ? activeSign : (bm.natal.anchors[j] + h - 1) % 12
    const ev = r.houses.find((v) => v.sign === target)
    const row = {
      reference: r.reference,
      eligible: r.eligible,
      theme: themes[ev.house - 1],
      evidence: ev,
    }
    {
      let p = document.createElement('p')
      p.textContent =
        row.reference +
        ' — ' +
        row.theme +
        ' · ' +
        (row.eligible
          ? 'Candidate count indication: ' + row.evidence.count_indication
          : 'Classical fallback: display only') +
        ' · Lord ' +
        row.evidence.lord
      $('themes').append(p)
    }
  }
  $('details').replaceChildren()
  for (const k of Object.keys(data).filter((k) => !['rings', 'reading_evidence'].includes(k))) {
    let d = document.createElement('details'),
      t = document.createElement('summary'),
      p = document.createElement('pre')
    t.textContent = k
    p.textContent = JSON.stringify(data[k], null, 2)
    d.append(t, p)
    $('details').append(d)
  }
}
function showKC(r, date) {
  const e = r.evidence,
    c = r.rules,
    grid = $('kcgrid')
  $('kcdate').textContent =
    date +
    ' · ' +
    (r.savya ? 'Savya' : 'Apasavya') +
    ' · Pāda ' +
    r.active_pada +
    ' · Position ' +
    e.slot +
    ' · ' +
    num(r.year_days) +
    ' days/year · ' +
    r.anchor_basis +
    ' anchors'
  grid.replaceChildren()
  function tile(name, title, sub) {
    let d = document.createElement('div')
    for (const [tag, v] of [
      ['small', name],
      ['strong', title],
      ['small', sub],
    ]) {
      let el = document.createElement(tag)
      el.textContent = v
      d.append(el)
    }
    grid.append(d)
  }
  for (const [title, period] of [
    ['Mahādaśā', r.major],
    ['Antardaśā', r.minor],
  ])
    tile(title, period[0], 'Age ' + num(period[1]).toFixed(3) + ' to ' + num(period[2]).toFixed(3))
  if (r.projected_dates)
    for (const [i, key] of ['major', 'minor'].entries()) {
      const dates = document.createElement('small')
      dates.textContent = r.projected_dates[key].join(' → ')
      grid.children[i].append(dates)
    }
  tile(
    'Entry movement',
    r.entry === 'unresolved' ? 'Unresolved boundary' : r.entry || 'Initial position',
    r.deha + ' (Deha) · ' + r.jiva + ' (Jīva)'
  )
  const lines = [
    'Research motifs only. These labels include disputed and incomplete readings. See the source review in Personal.',
    'House ' + c.house[0] + ' from Lagna · ' + c.house[1],
    'Ruler ' + r.lord + ' in ' + r.lord_sign + ' · ' + c.combined,
    'Birth division · ' + c.amsa[0] + ' · ' + (c.amsa[1] || 'Uncertain reading'),
  ]
  lines.push(
    'Natal Deha / Jīva · ' + r.natal_anchors.join(' / '),
    'Active Deha / Jīva · ' + r.active_anchors.join(' / '),
    'Birth table · ' +
      r.birth_table_division +
      ' · Active table · ' +
      r.table_division +
      ' · Major slot ' +
      r.table_slot +
      ' · Minor slot ' +
      r.minor_table_slot,
    'Birth balance · ' +
      r.balance_method +
      ' · ' +
      num(r.birth_elapsed).toFixed(4) +
      ' row years elapsed at birth',
    'House modifier · ' + c.house_modifier + ' · Occupants · ' + c.occupants
  )
  if (c.amsa_status === 'edition-variant')
    lines.push(c.amsa_source + ' · alternate reading for BPHS 46.122')
  if (r.sources.group_46) lines.push('BPHS 46.' + r.sources.group_46.join(' · '))
  if (r.sources.special_102) lines.push('BPHS 46.102 · ' + r.sources.special_102)
  if (r.sources.direction_disputed)
    lines.push(
      '46.110 · Sanskrit and Mishra II v. 58 give Cancer to Leo. English reverses the pair.'
    )
  if (r.savya) {
    for (const k of [49, 65, 64]) {
      let item = e['ch' + k]
      lines.push('BPHS ' + k + '.' + item[0] + ' · ' + (item[1] || 'Reading unresolved'))
    }
    lines.push('Chapters 49 and 65 · ' + e.comparison)
  } else lines.push('Apasavya · Direct-wheel passages withheld. See BPHS 64.56–58.')
  if (e.reverse_parallel) lines.push('BPHS ' + e.reverse_parallel.join(' · '))
  lines.push(...(e.source_notes || []))
  lines.push(
    'Subperiod ruler · ' +
      e.minor_lord +
      ' · ' +
      e.relation +
      ' to ' +
      r.lord +
      ' · ' +
      (['friend', 'enemy'].includes(e.relation)
        ? e.relation === 'friend'
          ? 'favourable under 64.58'
          : 'adverse under 64.58'
        : 'no friendship verdict')
  )
  const h = r.detail,
    t = h.table,
    z = h.rollover,
    d = h.directions
  $('kccompare').hidden = false
  $('kcnxt').textContent = [
    'From ' + z.from_sign + ' at age ' + num(z.at_year).toFixed(5) + ' daśā years',
    ...Object.entries(z.options).map(
      ([name, v]) =>
        (name === r.continuation ? '✓ ' : '') +
        name +
        ' · ' +
        v.first +
        ' → ' +
        v.second +
        ' · ' +
        v.entry +
        ' · pāda ' +
        v.pada
    ),
    'Each option starts from the current row. The check marks the selected rule.',
  ].join('\n')
  $('kcorder').textContent = minorOrder(r)
  $('kcfine').textContent = [
    'Timing only. Jātaka Pārijāta 17.109–110 supports proportional timing through Sūkṣma. The nested sign order and the Prāṇa extension remain model choices.',
    ...h.subperiods.map(
      (v) =>
        v.level +
        ' · ' +
        v.sign +
        ' · slot ' +
        v.slot +
        ' · age ' +
        num(v.start).toFixed(8) +
        ' to ' +
        num(v.end).toFixed(8)
    ),
  ].join('\n')
  const read = [t.basis + ' · ' + t.division + ' · slot ' + t.slot]
  if (!r.savya)
    read.push(
      'Corresponding direct entries are shown for comparison. Their effects on the reverse wheel remain open.'
    )
  for (const k of [49, 65, 64]) {
    const x = t['ch' + k]
    read.push('BPHS ' + k + '.' + x[0] + ' · ' + (x[1] || 'Unassigned'))
  }
  read.push(...t.notes, ...t.saturn_variants.map((v) => v.join(' · ')))
  read.push(
    'Major lord toward minor · ' +
      h.relation_major_to_minor +
      (h.relation_asymmetric ? ' · relation differs by direction' : '')
  )
  if (h.markati.either_direction)
    read.push(
      'Markaṭī tests · contextual ' +
        h.markati.contextual +
        ' · Leo to Cancer ' +
        (h.markati.leo_to_cancer ? 'yes' : 'no') +
        ' · either direction yes'
    )
  $('kctable').textContent = read.join('\n')
  const ctx = [
    'Sign direction · ' + d.sign + ' (' + d.sign_basis + ') · Lord strength · ' + d.lord_strength,
  ]
  for (const [name, dir] of Object.entries(d.occupant_strength))
    ctx.push(name + ' · ' + (dir || 'direction unassigned'))
  if (d.pair_passage) ctx.push('46.114–119 · ' + d.pair_passage)
  c.anchors.forEach((a, i) =>
    ctx.push(
      (i ? 'Jīva' : 'Deha') +
        ' · 46.123 count ' +
        a.count_123 +
        ' · ' +
        a.polarity +
        ' · Moon ' +
        a.diminished_moon +
        (a.competing_lists ? ' · competing lists' : '')
    )
  )
  if (h.yoga_context)
    ctx.push(
      'Basic natal list · ' + (h.yoga_context.basic.join(', ') || 'none'),
      'Qualified Gajakesari · ' + h.yoga_context.qualified.gajakesari.status,
      'Natal yogas are separate from period activation.'
    )
  $('kcctx').textContent = [...ctx, h.reading_scope].join('\n')
  $('kcread').textContent = lines.join('\n')
}
let ticket = 0
$('kcp').onchange = run
$('kcb').onchange = () => {
  $('kctime').hidden = $('kcb').value === 'angular'
  run()
}
$('kcapply').onclick = run
function balanceInput() {
  if ($('kcb').value === 'angular') return {}
  const elapsed = $('kcel').value.trim(),
    total = $('kctotal').value.trim()
  if (!elapsed || !total) throw Error('Enter both birth-star times and choose Apply times.')
  return { kala_balance: { method: $('kcb').value, elapsed, total } }
}
// The native executable serves a renderer with a fixed same-origin API.
const nativeOnly = $('engineChoice').dataset?.engine === 'linux'
const apiOrigin = nativeOnly ? location.origin : $('engineChoice').dataset?.api
let onServer = nativeOnly
if (apiOrigin) {
  const disclosure =
    'Server calculation sends birth time, coordinates, dates and chart settings to ' +
    apiOrigin +
    '.'
  const localPrivacy = $('birthPrivacy').textContent
  function updateChoice() {
    $('switchEngine').setAttribute('aria-pressed', String(onServer))
    $('switchEngine').textContent = onServer ? 'Use this device' : 'Use Linux server'
    $('engineNotice').textContent =
      (onServer ? 'Linux server active. ' : 'Calculating locally. ') + disclosure
    $('birthPrivacy').textContent = onServer ? disclosure : localPrivacy
    $('engineMode').textContent = onServer
      ? 'Khagola · native Linux.'
      : 'Khagola WebAssembly · on this device.'
  }
  updateChoice()
  $('engineChoice').hidden = false
  if (nativeOnly) {
    $('switchEngine').hidden = true
    $('switchEngine').style.display = 'none'
  } else {
    $('switchEngine').onclick = () => {
      onServer = !onServer
      updateChoice()
      run()
    }
  }
}

async function run() {
  let id = ++ticket,
    date = f.selected.value
  busy()
  try {
    $('engineStatus').textContent = $('message').textContent
    const input = { ...injectedInputs(f), ...balanceInput(), overview: true }
    const v = onServer ? await remoteChart(apiOrigin, input) : await localChart(input)
    if (id !== ticket) return
    $('engineStatus').textContent = onServer
      ? 'Calculated on Linux · Khagola'
      : 'Calculated locally · Khagola'
    displayFrame(v)
    showKC(v.kalachakra, date)
    data = v
    let y = data.life_year
    previewYear = y
    $('slider').value = y
    $('yr').textContent = y
    draw()
    renderPersonal(date)
    $('err').textContent = ''
  } catch (e) {
    if (id !== ticket) return
    $('engineStatus').textContent = 'Calculation stopped'
    data = null
    $('kccompare').hidden = true
    $('kcgrid').replaceChildren()
    $('kcdate').textContent = ''
    $('kcread').textContent = e.message
    $('err').textContent = e.message
    showError(e.message)
  }
}
$('export').onclick = () => {
  if (!data) return
  let u = URL.createObjectURL(
      new Blob([JSON.stringify({ ...data, natal_preview_year: previewYear }, null, 2)], {
        type: 'application/json',
      })
    ),
    a = document.createElement('a')
  a.href = u
  a.download = 'sudarshana-result.json'
  a.click()
  URL.revokeObjectURL(u)
}
f.onsubmit = (e) => {
  e.preventDefault()
  run()
}
$('mode').onchange = $('display').onchange = draw
$('slider').oninput = () => {
  previewYear = Number($('slider').value)
  $('yr').textContent = previewYear
  draw()
}
$('sync').onclick = () => {
  let b = f.birth.value,
    y = Number(b.slice(0, 4)) + Number($('slider').value) - 1,
    rest = b.slice(4)
  if (rest.startsWith('-02-29') && !(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)))
    rest = rest.replace('-02-29', '-03-01')
  f.selected.value = y + rest
  run()
}

function minorOrder(r) {
  // The packed row is 36 bits. Ordinary JS bit shifts discard the last sign.
  const order = Array.from({ length: 9 }, (_, offset) => {
    const slot = (r.index + offset) % 9
    const sign = Math.floor(Number(r.row_bits) / 16 ** slot) % 16
    return signs[sign] + (slot === r.minor_index ? ' (active)' : '')
  })
  return order.join(' → ') + '. Row total: ' + r.row_years + ' years.'
}

;
// The engine resolves the reference offset from the birth instant.
function injectedInputs(form) {
  const input = Object.fromEntries(new FormData(form))
  if ($('frameChoice').value === 'lahiri') delete input.offset
  else if (!String(input.offset ?? '').trim()) throw Error('Supply a numeric reference offset.')
  return input
}
function displayFrame(v) {
  const value = v.frame_audit
  $('frameValue').textContent =
    (value.method === 'manual' ? 'Manual' : 'Approximate mean Lahiri') +
    ' · ' +
    Number(value.offset_degrees).toFixed(7) +
    '° at birth. Used for Lagna only. Planetary longitudes already use the model’s sidereal frame.'
}

;
// A generic house count is not a dated event. Directional rules are kept separate.
const subjects = [
  [
    'briefcase-business',
    'Career & recognition',
    10,
    'Recognition is favoured. A promotion is not established.',
    'Efforts at work may face obstacles.',
    'The evidence does not settle a promotion or job change.',
  ],
  [
    'wallet',
    'Resources & savings',
    2,
    'The reading favours an increase in resources.',
    'The reading indicates pressure on household resources.',
    'There is no clear direction for accumulation.',
  ],
  [
    'wallet',
    'Income & gains',
    11,
    'The reading favours gains.',
    'The indication for gains is weak.',
    'The extent of a gain remains open.',
  ],
  [
    'wallet',
    'Expenditure',
    12,
    'The placement favours spending on constructive purposes.',
    'The reading cautions against wasted expenditure.',
    'The chart does not settle the purpose or size of expenses.',
  ],
  [
    'heart',
    'Marriage & partnerships',
    7,
    'The reading favours harmony in marriage.',
    'The reading suggests strain in a partnership.',
    'The chart does not establish a marriage date.',
  ],
  [
    'house',
    'Home, land & vehicles',
    4,
    'The reading favours comfort from home, land or vehicles.',
    'The indication of domestic ease is weak.',
    'A purchase or move cannot be inferred.',
  ],
  [
    'heart',
    'Children & family',
    5,
    'The reading favours happiness with children.',
    'The family indication is strained.',
    'No conclusion about pregnancy or childbirth follows.',
  ],
  [
    'sprout',
    'Education',
    5,
    'The reading favours learning.',
    'The reading suggests obstacles to study.',
    'An examination result cannot be inferred.',
  ],
  [
    'orbit',
    'Travel & relocation',
    12,
    '',
    '',
    'The chart does not establish a move abroad or permanent residence.',
  ],
  [
    'sprout',
    'Personal well-being',
    1,
    'The reading favours personal ease.',
    'The chart suggests less ease.',
    'The chart gives no single direction for personal well-being.',
  ],
]
function specific(d, i, e) {
  const g = d.graha_details,
    lord = g[e.lord],
    pos = lord.houses[0],
    own = ['own', 'exalted'].includes(lord.dignity)
  const house = (n) => d.classical_sudarshana.rings[0].houses.find((x) => x.house === n)
  const hit = (ch, v, phrase, meaning, kind) => ({
    kind,
    why: meaning,
    ref: source(ch, v, phrase, meaning),
  })
  const where = e.lord + ' rules house ' + e.house + ' and occupies house ' + pos + '. '
  const angle = [1, 4, 7, 10, 5, 9].includes(pos)
  if (i === 0) {
    const seventh = house(7)
    if (
      lord.dignity === 'debilitated' &&
      [e, seventh].every((x) => x.occupants.some((p) => x.planet_natures[p] === 'challenge'))
    )
      return hit(
        21,
        18,
        'कर्मवैकल्यमादिशेत्',
        'The career ruler is debilitated. The tenth and the tenth from it both contain adverse planets. This suggests obstacles to work, without specifying a job loss.',
        'challenge'
      )
    if (
      e.lord !== 'Jupiter' &&
      lord.dignity === 'exalted' &&
      g.Jupiter.sign === lord.sign &&
      g[house(9).lord].houses[0] === 10
    )
      return hit(
        21,
        8,
        'मानैश्वर्यप्रतापवान्',
        'The exalted career ruler shares Jupiter’s sign, with the ninth ruler in the tenth. This supports recognition.',
        'support'
      )
    if (
      lord.dignity === 'exalted' &&
      angle &&
      e.lord !== 'Jupiter' &&
      [...house(pos).occupants, ...house(pos).aspectors].includes('Jupiter')
    )
      return hit(
        21,
        14,
        'कर्मसहितो',
        'The exalted career ruler occupies an angle or trine with Jupiter or its aspect. Santhanam reads this as worthy actions. It does not establish job security.',
        'open'
      )
    if (own)
      return hit(
        21,
        2,
        'सबले',
        'The career ruler is in its own or exaltation sign. The separate strength requirement has not been established.',
        'open'
      )
  }
  if (i === 1 && (angle || pos === 2 || [6, 8, 12].includes(pos)))
    return hit(
      13,
      '1–2',
      'धनवृद्धिकरो',
      where +
        ([6, 8, 12].includes(pos)
          ? 'This placement weighs against accumulation.'
          : 'This placement supports accumulation.'),
      [6, 8, 12].includes(pos) ? 'challenge' : 'support'
    )
  if (i === 2 && (angle || pos === 11))
    return hit(22, 2, 'बहुलाभं', where + 'This placement favours gains.', 'support')
  if (
    i === 3 &&
    own &&
    e.occupants.some((p) => e.planet_natures[p] === 'support') &&
    house(pos).occupants.some((p) => p !== e.lord && house(pos).planet_natures[p] === 'support')
  )
    return hit(
      23,
      '1–2',
      'शुभकार्ये',
      'The ruler is in its own or exaltation sign with benefic company. A benefic occupies the twelfth. Spending may serve a constructive purpose.',
      'support'
    )
  if (i === 4 && own)
    return hit(
      18,
      1,
      'जायाधिपे',
      'The seventh ruler is in its own or exaltation sign. The text favours marital happiness.',
      'support'
    )
  if (i === 5) {
    const ownNinth =
      house(((lord.navamsa - d.chakra_bitmap.natal.anchors[0] + 12) % 12) + 1).lord === e.lord
    if (own || ownNinth)
      return hit(
        15,
        3,
        'भूमियानगृहादीनां',
        'The fourth ruler is ' +
          (own ? 'in its own or exaltation sign' : 'in its own navāṃśa') +
          '. This supports domestic comfort. It does not date a purchase.',
        'support'
      )
  }
  if (i === 6)
    return hit(
      16,
      '1–2',
      'पुत्रसुखं',
      'The opening condition differs across editions. No placement verdict is drawn from this passage. The general fifth-house theme is retained.',
      'open'
    )
  if (i === 7)
    return hit(
      11,
      6,
      'विद्यां',
      'The fifth concerns learning. It does not specify examination marks.',
      'open'
    )
  if (i === 8) {
    const adverse = (x) => x.planet_natures
    const others = house(pos)
    const company =
      others.occupants.some((p) => p !== e.lord && adverse(others)[p] === 'challenge') &&
      e.occupants.some((p) => adverse(e)[p] === 'challenge')
    const match =
      company && [others, e].every((x) => x.aspectors.some((p) => adverse(x)[p] === 'challenge'))
    return hit(
      23,
      11,
      'देशाद्देशान्तरं',
      match
        ? 'The twelfth ruler and the twelfth house both have adverse company and aspect under the stricter reading.'
        : 'This test requires adverse company and aspect for both the twelfth ruler and the twelfth house. The full combination is absent. That does not rule out travel.',
      match ? 'movement' : 'absent'
    )
  }
  return { kind: 'open', why: where, ref: '' }
}
const stampText = (s) => dateText(s) + ' · ' + s.slice(11, 19)
function predictionSet(d, r) {
  const k = d.kalachakra,
    dates = d.forecast_dates
  return subjects.map(([icon, title, h, pos, neg, neutral], i) => {
    const e = d.classical_sudarshana.rings[0].houses.find((x) => x.house === h)
    const natal = houseReading(e),
      rule = specific(d, i, e),
      directions = new Set(),
      reasons = [],
      refs = []
    const labels = {
      support: 'supportive',
      challenge: 'under pressure',
      mixed: 'mixed',
      mixed_or_neutral: 'mixed or neutral',
      unknown: 'uncertain',
      unresolved: 'unresolved',
      reduced: 'qualified support',
      caution: 'reduced caution',
    }
    function add(label, kind) {
      reasons.push(label + ' · ' + (labels[kind] || 'undetermined'))
      if (kind === 'reduced' || kind === 'caution')
        kind = kind === 'reduced' ? 'support' : 'challenge'
      if (['support', 'challenge', 'mixed'].includes(kind)) directions.add(kind)
    }
    const rows = r.rows.filter((row) => row.evidence.house === h)
    const travel = i === 8
    if (!travel) {
      if (['support', 'challenge'].includes(rule.kind)) add('Specific placement', rule.kind)
      for (const row of rows) {
        const ev = row.evidence
        const tied =
          ev.primary_counts.support > 0 && ev.primary_counts.support === ev.primary_counts.challenge
        // A repeated house indication is never a second independent testimony.
        add('Annual count from ' + row.reference, tied ? 'mixed' : ev.count_indication)
        refs.push(
          source(74, '19–22, 26', 'प्रतिवर्षादिजं', 'The annual count is provisional.') +
            houseReading(ev).refs
        )
        reasons.push(houseReading(ev).reason)
      }
      if (r.q === h) {
        add('Long period in ' + k.major[0], r.majorKind)
        refs.push(r.majorRefs)
        reasons.push(r.major)
        if (['friend', 'enemy'].includes(k.evidence.relation)) {
          reasons.push('Subperiod context only · ' + r.minor)
          refs.push(r.minorRefs)
        }
      }
    }
    const mixed = directions.has('mixed') || directions.size > 1
    let summary = mixed
      ? 'Mixed'
      : directions.has('support')
        ? 'Supportive'
        : directions.has('challenge')
          ? 'Under pressure'
          : 'Undetermined'
    let line = mixed || !directions.size ? neutral : directions.has('support') ? pos : neg
    if (!mixed && r.q === h && ['caution', 'reduced'].includes(r.majorKind)) line = r.major
    if (i === 3 && rule.kind !== 'support' && !mixed && r.q !== h) line = neutral
    if (travel) {
      summary = rule.kind === 'movement' ? 'Travel rule matched' : 'Travel rule not matched'
      line =
        rule.kind === 'movement'
          ? 'The text suggests movement between regions. A permanent move is not established.'
          : neutral
      reasons.push(
        'Expenses and relocation are judged separately. The twelfth-house window below is context only.'
      )
    }
    if (!reasons.length)
      reasons.push('No specific directional rule was established for the selected date.')
    const window = dates.windows.find((w) => w.house === h)
    const evidence =
      basis(h) +
      rule.ref +
      refs.join('') +
      source(
        74,
        '21–22, 26',
        'द्वादशानां',
        'Annual dates use the rising sign cycle. Overlaps are an app comparison only.'
      )
    return {
      icon,
      title,
      house: h,
      summary,
      line,
      reasons,
      notes: rule.why,
      natal:
        signs[e.sign] + ' · House ' + h + '. Ruler ' + e.lord + ' in ' + signs[e.lord_sign] + '.',
      refs: evidence,
      window,
    }
  })
}
function renderPredictions(d, r) {
  const set = predictionSet(d, r)
  d.personal_forecast = set.map(({ icon, refs, ...item }) => ({
    ...item,
    verses: [...new Set(Array.from(refs.matchAll(/BPHS ([\d., –]+)/g), (m) => m[1].trim()))],
  }))
  $('areas').innerHTML = set
    .map((t) => {
      const w = t.window
      let time = w
        ? '<b>' +
          (w.house === r.h ? 'Current annual focus · remaining interval' : 'Next annual focus') +
          '</b><br>' +
          dateText(w.start) +
          ' – ' +
          dateText(w.end)
        : 'Beyond the remaining 120-year chart range.'
      if (w)
        time += w.overlap.length
          ? w.overlap
              .map(
                ([a, b, m, n, links]) =>
                  '<br><b>' +
                  links.join(' + ') +
                  ' period match</b> · ' +
                  m +
                  ' / ' +
                  n +
                  '<br>' +
                  dateText(a) +
                  ' – ' +
                  dateText(b)
              )
              .join('')
          : '<br>No matching long or short sign during this annual interval.'
      return (
        '<details><summary><img alt="" src="' +
        iconPath(t.icon) +
        '"><span>' +
        t.title +
        '<small>' +
        t.summary +
        ' · ' +
        (t.window?.house === r.h ? 'Current annual focus' : 'House ' + t.house) +
        '</small></span></summary><p>' +
        t.line +
        '</p><p class="timing">' +
        time +
        '</p><p>' +
        t.reasons.join('<br>') +
        '</p><p>' +
        t.natal +
        ' ' +
        t.notes +
        '</p><div class=natalrefs>' +
        t.refs +
        '</div></details>'
      )
    })
    .join('')
  $('finer').innerHTML =
    d.forecast_dates.fine
      .map((p) => {
        return (
          '<div><b>' +
          p.level +
          ' · ' +
          p.sign +
          '</b><p>House ' +
          p.house +
          ' · Ruler ' +
          p.lord +
          '</p><small>' +
          stampText(p.start) +
          '<br>to ' +
          stampText(p.end) +
          '</small></div>'
        )
      })
      .join('') +
    sourcePanel(
      'Each child interval uses the parent duration multiplied by the sign years and divided by the row total. Below Antardaśā this is a model extension. Times use elapsed time from birth and the birth offset. Tutorial calendar labels elsewhere start at midnight.',
      source(
        51,
        '1–5',
        'प्रत्यन्तरदशादिकाः',
        'Several systems appear here. No recursive Kālachakra sign order is specified in these verses.'
      ) +
        source(61, 1, 'सर्वदशायोगैः', 'The first subdivision uses a proportional duration.') +
        source(62, 1, 'प्रत्यन्तरदशामितिः', 'The worked planetary example uses 120 years.') +
        source(
          63,
          1,
          'प्राणदशामितिः',
          'A planetary calculation. The commentaries differ over generalising the divisor. No finer friendship verdict is issued.'
        )
    )
}

;
// Terms identify passages in the Sanskrit Documents numbering. All English is editorial.
const topics = [
  ['Personal well-being', 'स्वभावञ्च', 'temperament and well-being'],
  ['Resources & family', 'धनधान्यं', 'family resources'],
  ['Initiative & siblings', 'विक्रमं', 'initiative and siblings'],
  ['Home & property', 'गृहं', 'home, land and vehicles'],
  ['Learning & children', 'विद्यां', 'learning and children'],
  ['Disputes', 'शत्रूंश्चैव', 'opposition'],
  ['Marriage & trade', 'वाणिज्यं', 'marriage and trade'],
  ['Inheritance', 'मृतधनं', 'inherited assets'],
  ['Duty & pilgrimage', 'तीर्थयात्रादिकं', 'religious duties and pilgrimage'],
  ['Work & standing', 'मानं', 'livelihood and recognition'],
  ['Gains', 'आयं', 'income and gains'],
  ['Expenses', 'व्ययं', 'expenses'],
]
// Each pair is the favourable-field and adverse-field reading respectively.
// Each direction is independent of the field class. Do not invert a reduced result.
const periods = [
  [
    'सुखं',
    'personal comfort',
    'The period favours personal ease.',
    'The period points to less ease.',
    'support',
    'challenge',
  ],
  [
    'वाक्पटुत्वं',
    'resources, learning and speech',
    'The period favours learning, fluent speech and material gains.',
    'The gains described for this period are less supported.',
    'support',
    'challenge',
  ],
  [
    'भ्रातृसुखं',
    'siblings and courage',
    'The period favours courage and enjoyment of your siblings’ company.',
    'The favourable indications for courage and sibling relations weaken.',
    'support',
    'challenge',
  ],
  [
    'भूमिगृहराज्यसुखाप्तयः',
    'home and land',
    'The period favours comfort from relatives, land or a home.',
    'The text gives less support for domestic comfort.',
    'support',
    'challenge',
  ],
  [
    'मित्रसंगमः',
    'friends, children and learning',
    'The period favours companionship, family happiness and learning.',
    'The text gives less support for ease in family life and study.',
    'support',
    'challenge',
  ],
  [
    'भयं',
    'opposition and anxiety',
    'The text gives a mixed reading for difficulties and opposition.',
    'The period emphasises anxiety about opposition.',
    'mixed',
    'challenge',
  ],
  [
    'पाणिग्रहः',
    'marriage and family',
    'The period favours marriage and family happiness.',
    'The text retains a weaker indication of marital happiness.',
    'support',
    'reduced',
  ],
  [
    'धनक्षयम्',
    'pressure on resources',
    'The text reduces the warning about a decline in resources.',
    'The text warns of pressure on resources.',
    'caution',
    'challenge',
  ],
  [
    'सत्कर्मधर्मसंसिद्धिं',
    'duties and family',
    'The period favours fulfilment of duties and family happiness.',
    'The favourable indication for fulfilling duties is weaker.',
    'support',
    'reduced',
  ],
  [
    'भूपसम्मानं',
    'recognition by authority',
    'The text favours recognition by someone in authority.',
    'The text gives mixed indications for recognition.',
    'support',
    'mixed',
  ],
  [
    'धनवस्त्राप्ति',
    'material gains',
    'The period favours material gains and good company.',
    'The indication of gain is limited.',
    'support',
    'reduced',
  ],
  [
    'उद्योगभङ्ग',
    'expenses and interrupted work',
    'The warning about wasted expenditure and interrupted work is reduced.',
    'The text warns of interrupted work and wasted expenditure.',
    'caution',
    'challenge',
  ],
]
function longPeriod(k) {
  const h = k.rules.house[0],
    p = periods[h - 1],
    c = k.rules
  if (c.combined === 'mixed')
    return ['mixed', 'The sign and its occupants disagree about ' + p[1] + '.']
  if (c.combined === 'unknown' || !['support', 'challenge'].includes(c.field))
    return ['unknown', 'The chart does not establish a direction for ' + p[1] + '.']
  const i = c.field === 'support' ? 0 : 1
  return [p[4 + i], p[2 + i]]
}
function source(ch, v, phrase, meaning) {
  const doc = {
    3: '0110',
    11: '1120',
    13: '1120',
    15: '1120',
    16: '1120',
    18: '1120',
    21: '2130',
    22: '2130',
    23: '2130',
    51: '5160',
    61: '6170',
    62: '6170',
    63: '6170',
    46: '4650',
    64: '6170',
    74: '7180',
  }[ch]
  return (
    '<div class="verse"><a target="_blank" rel="noopener" href="https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par' +
    doc +
    '.html">BPHS ' +
    ch +
    '.' +
    v +
    ' ↗</a> <span lang="sa">' +
    phrase +
    '</span><small>' +
    meaning +
    '</small></div>'
  )
}
const basis = (h) =>
  source(11, h + 1, topics[h - 1][1], 'House ' + h + ' concerns ' + topics[h - 1][2] + '.')
const natureSource = () =>
  source(
    3,
    11,
    'क्रूराः',
    'Traditional planet classes. The engine estimates the Moon’s condition by phase and Mercury’s by company.'
  )
function houseReading(e) {
  const h = e.house,
    t = topics[h - 1],
    kind = e.count_indication
  const name =
    {
      support: 'Supportive',
      challenge: 'Under pressure',
      mixed_or_neutral: 'Mixed or neutral',
      unresolved: 'Unresolved',
    }[kind] || 'Unresolved'
  const line =
    kind === 'support'
      ? 'The annual count favours ' + t[2] + '.'
      : kind === 'challenge'
        ? 'The annual count suggests strain around ' + t[2] + '.'
        : kind === 'mixed_or_neutral'
          ? 'The chart gives no clear advantage or obstacle for ' + t[2] + '.'
          : 'The evidence is insufficient to predict a direction for ' + t[2] + '.'
  const mode = e.occupants.length
    ? 'Occupants'
    : e.aspectors.length
      ? 'Planets aspecting this empty sign'
      : 'No occupant or aspect. The ruler is used'
  const reason =
    signs[e.sign] +
    ' · House ' +
    h +
    ' · ' +
    mode +
    ' — ' +
    e.primary.map((p) => p + ' (' + e.planet_natures[p] + ')').join(', ') +
    '. Ruler ' +
    e.lord +
    ' is in ' +
    signs[e.lord_sign] +
    '.'
  const refs =
    basis(h) +
    (e.occupants.length || e.aspectors.length
      ? source(74, '10–13', 'ग्रहदृष्टिसमं', 'Use occupants first, then aspects for an empty house.')
      : source(74, 14, 'तत्स्वामिवशतः', 'With neither occupants nor aspects, judge by the ruler.')) +
    source(
      74,
      '8–13',
      'शुभाधिके',
      'Compare supportive and adverse influences, allowing for the Sun and exaltation exceptions.'
    ) +
    natureSource()
  return { kind, name, line, reason, refs }
}
function sourcePanel(reason, refs) {
  return (
    '<details class="proof"><summary>Chart evidence & Sanskrit</summary><p>' +
    reason +
    '</p>' +
    refs +
    '<a href="#audit">See source notes and limits</a></details>'
  )
}
function buildForecast(d) {
  const k = d.kalachakra,
    ev = k.evidence,
    rows = d.readings.sign.filter((r) => r.eligible),
    a = rows[0].evidence,
    h = a.house,
    annual = houseReading(a),
    q = k.rules.house[0],
    p = periods[q - 1]
  const annualRefs =
    source(
      74,
      '15–17, 27–28',
      'उभयत्र',
      'This is a provisional count. A final reading also calls for strength, divisional placements and Aṣṭakavarga.'
    ) +
    rows
      .slice(1)
      .map((x) => basis(x.evidence.house))
      .join('') +
    source(
      74,
      '19–22, 26',
      'प्रतिवर्षादिजं',
      'Read the houses in yearly succession. When two anchors coincide, use the rising sign alone.'
    ) +
    annual.refs
  const annualWhy =
    'The active sign is ' +
    signs[a.sign] +
    '. ' +
    rows
      .map(
        (r) =>
          r.reference +
          ' · house ' +
          r.evidence.house +
          ' (' +
          topics[r.evidence.house - 1][0] +
          ')'
      )
      .join(' · ') +
    '. ' +
    (d.classical_fallback
      ? 'Two or more anchors coincide, so only Lagna is used. '
      : 'The headline uses the rising sign. Comparing one sign across circles is a model choice. The other circles describe the same sign from the Moon and Sun. ') +
    annual.reason
  const field = k.rules.field,
    [majorKind, major] = longPeriod(k)
  const occ =
    d.chakra_bitmap.natal.graha_order.filter((_, i) => k.occupants & (1 << i)).join(', ') || 'none'
  const majorWhy =
    k.major[0] +
    ' is house ' +
    q +
    ' from the rising sign. Its ruler is ' +
    k.lord +
    ' in ' +
    k.lord_sign +
    '. Natal occupants — ' +
    occ +
    '. The model uses the ruler to classify the sign (' +
    field +
    ') and checks the occupants (' +
    k.rules.occupants +
    ').'
  const majorRefs =
    source(
      46,
      k.rules.house.slice(2).join('–'),
      p[0],
      'The period of house ' +
        q +
        ' concerns ' +
        p[1] +
        '. The verses qualify the result by the nature of the sign.'
    ) +
    source(
      46,
      '129–130',
      'मिश्रफला',
      'Opposing influences of the sign and its occupants give a mixed result.'
    ) +
    natureSource()
  const rel = ev.relation
  const minor =
    rel === 'friend'
      ? 'The friendship rule favours this subperiod, even with a generally adverse ruler.'
      : rel === 'enemy'
        ? 'The friendship rule weighs against this subperiod, even with a generally favourable ruler.'
        : (rel === 'same'
            ? 'Both periods have the same ruler.'
            : 'The shorter period’s ruler is neutral toward the longer period’s ruler.') +
          ' The friendship rule gives no separate forecast here.'
  const minorWhy =
    k.minor[0] +
    ' is ruled by ' +
    ev.minor_lord +
    '. The engine checks ' +
    ev.minor_lord +
    ' toward ' +
    k.lord +
    ' (' +
    rel +
    '). Following Santhanam, the relationship is read from the shorter ruler toward the longer one. Natural friendship alone is a model choice.' +
    (!k.savya ? ' This is a reverse sequence. Direct sequence examples have been withheld.' : '')
  const minorRefs =
    source(
      64,
      '56–58',
      'सुहृदोऽन्तर्दशा',
      'A friendly ruler favours the subperiod. A hostile one can obstruct it.'
    ) +
    source(
      3,
      '55–57',
      'सुहृदो',
      'Natural friendship is distinct from temporary or combined friendship.'
    ) +
    source(
      51,
      '1–2',
      'आदावन्तर्दशा पाकपतेस्तत्क्रमतोऽपराः',
      'The period ruler comes first. Returning to the first sign of the same row is the app’s interpretation.'
    )
  return {
    annual,
    annualWhy,
    annualRefs,
    majorKind,
    major,
    majorWhy,
    majorRefs,
    minor,
    minorWhy,
    minorRefs,
    h,
    q,
    rows,
  }
}
function forecast(date) {
  const k = data.kalachakra,
    r = buildForecast(data),
    y = data.life_year
  const birthday = new Date(
    Date.UTC(
      +f.birth.value.slice(0, 4) + y,
      +f.birth.value.slice(5, 7) - 1,
      +f.birth.value.slice(8, 10)
    )
  )
    .toISOString()
    .slice(0, 10)
  const next = [birthday, k.projected_dates.minor[1], k.projected_dates.major[1]].sort()[0]
  $('headline').textContent = topics[r.h - 1][0]
  const link = r.h === r.q ? 'The annual and long periods both point to house ' + r.h + '. ' : ''
  $('reflection').textContent = link + r.annual.line + ' ' + r.major
  const card = (title, until, line, why, refs) =>
    '<div><small>' +
    until +
    '</small><h3>' +
    title +
    '</h3><p>' +
    line +
    '</p>' +
    sourcePanel(why, refs) +
    '</div>'
  $('readingCards').innerHTML =
    card(
      'Sudarshana · ' + signs[data.active_sign],
      'Annual focus until ' + dateText(birthday),
      r.annual.name +
        ' · ' +
        r.annual.line +
        (r.rows.length > 1
          ? ' The Moon and Sun also connect this sign to ' +
            r.rows
              .slice(1)
              .map((x) => topics[x.evidence.house - 1][0].toLowerCase())
              .join(' and ') +
            '.'
          : ''),
      r.annualWhy,
      r.annualRefs
    ) +
    card(
      'Mahādaśā · ' + k.major[0],
      'Long period until ' + dateText(k.projected_dates.major[1]),
      r.major,
      r.majorWhy,
      r.majorRefs
    ) +
    card(
      'Antardaśā · ' + k.minor[0],
      'Short period until ' + dateText(k.projected_dates.minor[1]),
      r.minor,
      r.minorWhy,
      r.minorRefs
    )
  $('windowNote').textContent =
    (sample ? 'Example chart. Enter your birth details for your own reading. ' : '') +
    'This combination changes on ' +
    dateText(next) +
    '. These are provisional readings of printed texts. Dates describe periods, not promised events.'
  renderPredictions(data, r)
}

;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
$('lotus').innerHTML =
  repeat(
    12,
    (i) =>
      '<path transform="rotate(' +
      i * 30 +
      ')" d="M0 -20Q-11 -9 0 0Q11 -9 0 -20Z" stroke="#5f4899" fill="none" stroke-width="1.25"/>'
  ) + '<circle r="4" fill="#c79141"/>'
function dial(y) {
  const gold = '#f7d598'
  $('dial').innerHTML =
    '<g fill="none" stroke="' +
    gold +
    '">' +
    [77, 82, 121, 149, 153, 166]
      .map((r) => '<circle opacity=".58" r="' + r + '" stroke-width=".7"/>')
      .join('') +
    repeat(
      144,
      (i) =>
        '<path transform="rotate(' +
        i * 2.5 +
        ')" opacity=".7" d="M0 -154v' +
        (i % 6 ? 3 : 9) +
        '" stroke-width=".7"/>'
    ) +
    repeat(
      12,
      (i) =>
        '<g transform="rotate(' +
        i * 30 +
        ')"><path opacity=".58" stroke-width=".8" d="M0 -123Q-49 -91 0 -82Q49 -91 0 -123ZM0 -123Q-29 -97 0 -83Q29 -97 0 -123ZM0 -121V-83M0 -107L5 -101L0 -95L-5 -101Z"/><path transform="rotate(15)" d="M0 -148V-121L-8 -103L0 -86L8 -103L0 -121" opacity=".45"/><circle r="2" cy="-166" fill="' +
        gold +
        '"/>' +
        (i === y - 1 ? '<circle r="13" cy="-135" fill="' + gold + '"/>' : '') +
        '<text transform="translate(0 -135) rotate(' +
        -i * 30 +
        ')" text-anchor="middle" y="5" font-size="15" stroke="none" fill="' +
        (i === y - 1 ? '#251f40' : '#ffe8bd') +
        '">' +
        (i + 1) +
        '</text></g>'
    ) +
    '</g><g fill="' +
    gold +
    '" text-anchor="middle"><text y="-37" font-size="10" letter-spacing="3">YEAR</text><text y="21" font-size="66" font-family="Georgia">' +
    y +
    '</text><text y="46" font-size="12" letter-spacing="2">OF 12</text></g>'
}
let sample = true,
  place = 'Bhubaneswar, India',
  range = 1,
  cities,
  chosen
const dateText = (iso) =>
  new Date(iso.slice(0, 10) + 'T12:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
const shift = () => f.birth.value.slice(-6)
function now() {
  const z = shift()
  return (
    new Date(Date.now() + (z[0] === '-' ? -1 : 1) * (+z.slice(1, 3) * 60 + +z.slice(-2)) * 60000)
      .toISOString()
      .slice(0, 19) + z
  )
}
function goToday() {
  f.selected.value = now()
  run()
}
function busy() {
  $('message').textContent = onServer
    ? 'Calculating on Linux. A sleeping server may take a minute to start…'
    : 'Calculating on this device…'
  $('results').hidden = true
}
function showError(msg) {
  $('message').textContent = onServer
    ? msg
    : msg + ' Check the birth details, date or Research settings.'
  $('results').hidden = true
}
function renderPersonal(date) {
  const y = ((data.life_year - 1) % 12) + 1,
    k = data.kalachakra,
    t = topics[y - 1]
  $('day').value = date.slice(0, 10)
  $('day').min = f.birth.value.slice(0, 10)
  $('profile').innerHTML = sample ? '<b>Sample chart</b>' : ''
  $('profile').append(dateText(f.birth.value) + ' · ' + f.birth.value.slice(11, 16) + ' · ' + place)
  $('phase').textContent = '✧  Year ' + y + ' of 12  ·  Cycle ' + data.cycle
  dial(y)
  $('periods').innerHTML = ['major', 'minor']
    .map(
      (m, i) =>
        '<div><span>' +
        (i ? 'Short period' : 'Long period') +
        '</span><strong>' +
        k[m][0] +
        '</strong><small>Until ' +
        dateText(k.projected_dates[m][1]) +
        '</small></div>'
    )
    .join('')
  forecast(date)
  $('anchors').innerHTML = data.chakra_bitmap.natal.anchors
    .map(
      (s, i) =>
        '<div><img alt="" src="' +
        iconPath(['sunrise', 'moon', 'sun'][i]) +
        '"><b>' +
        ['Rising sign', 'Moon', 'Sun'][i] +
        ' · ' +
        signs[s] +
        '</b><small>' +
        [
          'The sign rising at birth sets the starting point for your annual cycle.',
          'Your Moon’s position at birth sets the starting point for the long and short periods.',
          'Your Sun sign starts the outer circle, a second way to look at the year alongside the Moon.',
        ][i] +
        '</small></div>'
    )
    .join('')
  $('convention').textContent =
    $('frameValue').textContent +
    ' Period rule · “' +
    $('kcp').selectedOptions[0].textContent +
    '” rule. Adjust these in Research. The period rule can change dates. The reference offset can change the rising sign and house readings.'
  timeline()
  $('message').textContent = ''
  $('results').hidden = false
}
function timeline() {
  if (!data) return
  Array.from($('ranges').children).forEach((b, i) => b.setAttribute('aria-pressed', i === range))
  const a = num(data.kalachakra.elapsed_years),
    b = f.birth.value.slice(0, 10),
    today = $('day').value,
    events = [],
    life = range === 3
  const ann = (d, n) =>
    new Date(Date.UTC(+d.slice(0, 4) + n, +d.slice(5, 7) - 1, +d.slice(8)))
      .toISOString()
      .slice(0, 10)
  const end = [
    new Date(Date.parse(today) + 30 * 864e5).toISOString().slice(0, 10),
    ann(today, 1),
    ann(today, 12),
    ann(b, 120),
  ][range]
  if (!life)
    events.push([
      today,
      'Year ' + (((data.life_year - 1) % 12) + 1) + ' · ' + $('headline').textContent,
      'Long period in ' +
        data.kalachakra.major[0] +
        ' · Short period in ' +
        data.kalachakra.minor[0],
    ])
  for (let n = data.life_year; !life && n < 120 && ann(b, n) <= end; n++)
    events.push([ann(b, n), 'Year ' + ((n % 12) + 1) + ' begins', topics[n % 12][0]])
  let last = ''
  for (const [major, minor, start, finish, from, to, age] of data.timeline) {
    if (life) {
      if (last !== start)
        events.push([
          age === 0 ? b : start,
          major + ' · Long period',
          'Until ' + dateText(finish) + (age === 0 ? ' · Active at birth' : ''),
        ])
      last = start
    } else if (age > a && from <= end && from < ann(b, 120))
      events.push([
        from,
        (start === from ? major + ' long period begins · ' : '') + minor + ' short period',
        'Until ' + dateText(to),
      ])
  }
  events.sort((x, y) => x[0].localeCompare(y[0]))
  $('events').innerHTML =
    events
      .map(
        ([d, title, s]) =>
          '<div><span>' + dateText(d) + '</span><b>' + title + '</b><small>' + s + '</small></div>'
      )
      .join('') +
    (life
      ? '<small>Long periods starting within the first 120 years. This is not a lifespan estimate.</small>'
      : events.length === 1
        ? '<small>No annual or period changes through ' + dateText(end) + '.</small>'
        : '')
  $('events').scrollTop = 0
}
Array.from($('ranges').children).forEach(
  (b, i) =>
    (b.onclick = () => {
      range = i
      timeline()
    })
)
function modeView(lab) {
  $('personal').hidden = lab
  $('research').hidden = !lab
  $('labBtn').setAttribute('aria-pressed', lab)
  $('homeBtn').setAttribute('aria-pressed', !lab)
  window.scrollTo(0, 0)
}
$('homeBtn').onclick = () => modeView(false)
$('labBtn').onclick = () => modeView(true)
$('today').onclick = goToday
$('day').onchange = () => {
  let d = $('day').value
  if (d) {
    f.selected.value =
      d === now().slice(0, 10)
        ? now()
        : d === f.birth.value.slice(0, 10)
          ? f.birth.value
          : d + 'T12:00:00' + shift()
    run()
  }
}
const countries = new Intl.DisplayNames('en', { type: 'region' })
const clean = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const aliases = {
  bangalore: 'bengaluru',
  bhubaneswar: 'bhubaneshwar',
  bombay: 'mumbai',
  madras: 'chennai',
  calcutta: 'kolkata',
}
function search() {
  let q = clean($('city').value.trim())
  $('matches').replaceChildren()
  if (!cities || q.length < 2) return
  let count = 0
  for (const c of cities) {
    const n = clean(c[0])
    if (!n.startsWith(q) && n !== aliases[q] && aliases[n] !== q) continue
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.textContent =
      c[0] + ', ' + countries.of(c[1]) + ' · ' + c[2].toFixed(2) + ', ' + c[3].toFixed(2)
    btn.onclick = () => {
      chosen = c
      $('city').value = c[0] + ', ' + countries.of(c[1])
      $('matches').replaceChildren()
      $('lat').value = c[2]
      $('lon').value = c[3]
      $('custom').open = false
      updateZone()
    }
    $('matches').append(btn)
    if (++count === 12) break
  }
  if (!count) $('matches').textContent = 'Try another spelling or enter the location below.'
}
function offsetAt(zone) {
  if (!$('dob').value || !$('tob').value) return ''
  const wall = Date.parse($('dob').value + 'T' + $('tob').value + 'Z')
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeZoneName: 'longOffset' })
  let off = '+00:00',
    instant = wall
  for (let i = 0; i < 4; i++) {
    off =
      fmt
        .formatToParts(instant)
        .find((p) => p.type === 'timeZoneName')
        .value.slice(3) || '+00:00'
    const next = Date.parse($('dob').value + 'T' + $('tob').value + off)
    if (next === instant) return off
    instant = next
  }
  return ''
}
function updateZone() {
  if (!chosen) return
  let z = ''
  try {
    z = offsetAt(chosen[4])
  } catch {}
  $('utc').value = z
  $('zone').textContent =
    chosen[4] +
    ' · ' +
    (z
      ? 'Estimated UTC' + z + ' at birth. Check if clocks changed that day.'
      : 'Check the local time and offset.')
}
$('dob').onchange = $('tob').onchange = updateZone
$('city').oninput = () => {
  chosen = null
  $('zone').textContent = ''
  $('lat').value = $('lon').value = $('utc').value = ''
  search()
}
$('edit').onclick = async () => {
  $('modal').showModal()
  if (!cities)
    try {
      cities = await loadCities()
      if (!chosen) search()
    } catch {
      $('warning').textContent = 'City list unavailable. Use manual coordinates.'
    }
}
$('closeBtn').onclick = () => $('modal').close()
$('entry').onsubmit = (e) => {
  e.preventDefault()
  const z = $('utc').value.trim(),
    b = $('dob').value + 'T' + $('tob').value + ($('tob').value.length === 5 ? ':00' : '') + z
  if (
    !$('lat').value ||
    !$('lon').value ||
    !/^[-+](0\d|1[0-4]):[0-5]\d$/.test(z) ||
    !Number.isFinite(Date.parse(b))
  )
    return ($('warning').textContent =
      'Choose a city from the list or supply coordinates and a UTC offset.')
  if (Date.parse(b) > Date.now() || Date.now() - Date.parse(b) > 120 * 365.2425 * 864e5)
    return ($('warning').textContent = 'Enter a birth date within the last 120 years.')
  f.birth.value = b
  f.latitude.value = $('lat').value
  f.longitude.value = $('lon').value
  place = $('city').value
  sample = false
  $('warning').textContent = ''
  $('modal').close()
  $('kcb').value = 'angular'
  $('kctime').hidden = true
  f.sunrise.value = f.sunset.value = f.partner_moon.value = ''
  modeView(false)
  goToday()
}
for (const key of ['birth', 'latitude', 'longitude'])
  f.elements[key].oninput = () => {
    sample = false
    place = 'Custom location'
  }

function setFrame() {
  const auto = $('frameChoice').value === 'lahiri'
  f.offset.disabled = auto
  $('manualFrame').style.display = auto ? 'none' : 'grid'
}
$('frameChoice').onchange = () => {
  setFrame()
  run()
}
setFrame()
goToday()

;
}