# Requests and integration

[Project index](../README.md) · [Linux API](server.md) · [Examples](../examples) · [Binary ABI](ABI.md) · [V16/1](v16.md)

## Select a route

| Request | Required input for the example | Try it |
| --- | --- | --- |
| Period timing | Moon longitude in degrees, optional elapsed years | [JSON](../examples/timing.json) · [XML](../examples/timing.xml) |
| Birth balance | Moon, policy and balance method with elapsed and total values | [JSON](../examples/balance.json) |
| Supplied chart | All nine positions and zero-based Lagna sign | [JSON](../examples/chart.json) · [XML](../examples/chart.xml) |
| Computed overview | Birth and selected timestamps, latitude and longitude | [JSON](../examples/birth.json) · [XML](../examples/birth.xml) |
| Compact chart | Computed overview input with the V16/1 endpoint | [JS client](../examples/chart-client.mjs) |

The timing request below selects the same longitude and elapsed time in either syntax. Rational values in JSON are strings.

```json
{"moon":"110/3","elapsed":86}
```

```xml
<request><moon>110/3</moon><elapsed>86</elapsed></request>
```

Use exactly one of `policy` and `kala_policy` when overriding the family default. Other choices are zodiac, triad, star, repeat and tutorial. Tutorial uses 360 days per year. The other policies use 146097/400 days. For the angular balance omit the balance object. The alternate methods are mean15 and actual. The timing output includes the birth and active pādas, major and minor periods, and their interval data.

Use Gregorian timestamps such as `1996-07-14T08:15:00+05:30`. The numeric UTC offset belongs in the timestamp. The request field `offset` is an angular correction in degrees. Longitude ranges from −180 to 180 degrees, latitude strictly between −90 and 90. The optional Venus variant is 535 or 635. The Moon and supplied positions are already angular coordinates. A supplied chart cannot be combined with the computed overview route.

## Framing and failure handling

- The default CLI accepts one document on standard input and writes the matching response format. Shell exit status is nonzero on failure. Invalid wire requests can produce an error object in the response.
- `--lines` processes one compact document per line. Inspect each response for errors. A request may contain at most 65,535 bytes including its line terminator.
- `--binary` takes concatenated 256-byte records and emits 1,032 bytes per record. Inspect the leading status word before reading the payload.
- `--vargas-v1` takes one computed birth request. Require a successful exit and exactly 20 bytes. `--vargas` is its alias.

The parser accepts the documented schema, printable ASCII values and a restricted escape set. It rejects duplicate fields, unsupported keys, arbitrary nesting and arrays. XML uses a request root with simple child elements. Avoid attributes, namespaces, entities, comments and DTDs. The [parser](../src/01_io.kha) and [field list](../src/11_schema.kha) define the supported subset.

## Embedding

```js
import { readFile } from 'node:fs/promises'
import { createKhagola } from './khagola.mjs'

const engine = await createKhagola(await readFile('generated/kala.wasm'))
const result = JSON.parse(engine.request('{"moon":30}'))
if (result.error) throw Error(result.error)
console.log(result.birth_pada) // 10
```

In a browser, pass the ArrayBuffer from the module response. For native embedding include [khagola.h](../runtime/khagola.h) and link the CMake library. Supply valid, disjoint buffers of the sizes in the header. The pointer returned by kh_request belongs to the library. Copy exactly the returned byte count before another wire call. Use kh_chart20 with a caller-owned 20-byte output buffer for the compact endpoint.
