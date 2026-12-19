// Simulated DOM to check the offline runner in Node. No browser timing claims.
const fs = require('fs'),
  assert = require('assert')
const fields = {}
const document = {
  hidden: false,
  getElementById(id) {
    return (fields[id] ??= {
      html: '',
      insertAdjacentHTML(where, text) {
        this.html += text
      },
    })
  },
}
const script = fs
  .readFileSync('Khagola-Browser-Benchmark.html', 'utf8')
  .split('<script>')[1]
  .split('</script>')[0]
new Function('document', script)(document)
fields.run.onclick().then(() => {
  console.log(fields.state.textContent)
  assert(fields.state.textContent.startsWith('Checks passed'))
  assert.equal(fields.results.html.match(/<tr>/g).length, 8)
  assert.equal(fields.save.disabled, false)
})
