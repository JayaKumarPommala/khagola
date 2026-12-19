import { readers } from '../../clients/chart/chart.mjs'
import { createKhagola } from '../../khagola.mjs'
export async function measure(bytes, a, b, update = async () => {}) {
  const { instance } = await WebAssembly.instantiate(bytes)
  const { vargas: v } = await createKhagola(bytes)
  const methods = readers(instance.exports, v, true)
  const jobs = [],
    rows = [],
    labels = ['D9', 'D1+D3+D9', 'All 16']
  let sink = 0
  for (const [label, data, expected] of [
    ['Exact', a, 3123796727],
    ['Intervals', b, 1037189773],
  ]) {
    if (data.length !== 2420) throw Error('bad dataset')
    const charts = Array.from({ length: 121 }, (_, i) => data.subarray(i * 20, i * 20 + 20))
    let h = 2166136261
    for (let m = 0; m < 3; m++) {
      const sel = methods[m],
        n = sel.cols.length
      const out = new Uint8Array(n * 10),
        status = new Uint8Array(10),
        gold = new Uint8Array(n * 10),
        states = new Uint8Array(10)
      for (const chart of charts) {
        sel.reference(chart, gold, states)
        if (m === 2)
          for (const arr of [gold, states])
            for (const x of arr) h = Math.imul(h ^ x, 16777619) >>> 0
        for (const f of [sel.formula, sel.lookup]) {
          out.fill(255)
          status.fill(255)
          f(chart, out, status)
          if (!out.every((x, i) => x === gold[i]) || !status.every((x, i) => x === states[i]))
            throw Error('mismatch')
        }
      }
      for (const method of ['reference', 'formula', 'lookup']) {
        const f = sel[method]
        function batch(repeats) {
          let sum = 0
          const begin = performance.now()
          for (let j = 0; j < repeats; j++)
            for (let i = 0; i < 121; i++) {
              f(charts[i], out, status)
              sum += out[0] + out[out.length - 1] + status[i % 10]
            }
          const dt = performance.now() - begin
          sink = (sink + sum) >>> 0
          return dt
        }
        jobs.push({ label, selection: labels[m], method, batch, reps: 1 })
      }
    }
    if (h !== expected) throw Error('fixture checksum failed ' + label)
  }
  for (const job of jobs) {
    job.batch(4)
    while (job.batch(job.reps) < 5 && job.reps < 4096) job.reps *= 2
  }
  for (let trial = 1; trial <= 15; trial++) {
    await update(trial)
    for (let j = 0; j < jobs.length; j++) {
      const job = jobs[(j + 7 * trial) % jobs.length],
        count = job.reps * 121
      const elapsed = job.batch(job.reps)
      rows.push([
        job.label,
        job.selection,
        job.method,
        trial,
        count,
        elapsed,
        (1000 * elapsed) / count,
      ])
    }
  }
  const summary = jobs.map((j) => {
    const samples = rows
      .filter((r) => r[0] === j.label && r[1] === j.selection && r[2] === j.method)
      .map((r) => r[6])
      .sort((a, b) => a - b)
    return [j.label, j.selection, j.method, samples[7], samples[13]]
  })
  return { rows, summary, sink }
}
export function csv(result, env) {
  const header = 'fixture,selection,method,trial,charts,elapsed_ms,us_per_chart,runtime'
  return (
    [
      header,
      ...result.rows.map((row) => row.join(',') + ',"' + env.replaceAll('"', '""') + '"'),
    ].join('\n') + '\n'
  )
}
