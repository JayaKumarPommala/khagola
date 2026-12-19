# Kālachakra binary v1

The portable kernel has a C11 entry point kh_eval and a WebAssembly export kernel. Use the CLI flag --binary or the binary adapter in khagola.mjs. The language implements the checked Astro-Kalachakra subset.


The engine evaluates an exact integer program. The packed 36-bit row stores nine four-bit zero-based signs, earliest at the low end. A 60-bit word stores each sign's duration in five bits. The angular coordinate uses 3 × degrees / 10. Its integer part identifies a pāda, and its fractional part determines consumed time. Repeated signs keep their distinct slots. Major and child intervals include the left edge and exclude the right. Subdivision selection uses the integer tick on a progressively finer grid. For nonnegative rationals x and y and a grid multiplier D, add floor(Dx) and floor(Dy), then add a carry if their fractional parts sum to at least one. The remainder comparison uses two full-width products. This preserves exact ties even if the common denominator would exceed a word.

### Language

Words are whitespace delimited. A standalone # starts a comment through the newline. Literals are nonnegative signed-64 decimal integers. Expressions are postfix. Every call starts with zeroed request-local cells and a zeroed scratch bank. Assignment with `-> name` creates or updates a named cell. Names are visible across subsequent definitions. A first assignment in a skipped branch leaves that cell zero. Procedures can mutate those cells. Earlier procedures may be invoked by name. Recursion and forward calls are rejected. End each definition with `end`.

- A `stage` leaves the data stack unchanged. A `formula` returns one word. A `neuron` returns a checked bit. A final `engine` consumes no stack arguments and leaves no stack values.
- The compiler checks branch and loop stack balance. Use `condition if ... else ... end` and `while condition do ... end`. Any nonzero word is true. Each loop test consumes one unit of a 10,000-test budget.
- Checked operations are `+ - *`, Euclidean `/ %` with positive divisor, and `gcd` on nonnegative integers. `a b d muldiv` and `a b d mulrem` use a nonnegative 128-bit product and a positive divisor with signed-64 quotient. `a b c d below` compares a/b and c/d with positive denominators. Comparisons `eq ne lt le gt ge` return bits.
- Bit operations are `and or xor shr shl count`. Logical shifts take counts from 0 through 63 and discard shifted-out bits. `not` tests for zero. `require` fails on zero.
- Use `index input`, `value index emit`, `index fetch` and `value index store`. The indexed scratch bank holds 256 words in addition to 1,024 named cells. The portable profile limits named cells to 1,024.
- The Gati neurons read previous and next signs as well as the active pair. Other neurons test containment, both affected anchors and relationship adjustments. Evaluation order is fixed in source. Unknown polarity is an explicit mask. This is deterministic rule evaluation with no learning or predictive state.

## Binary v1

Little-endian signed 64-bit words. The executable reads exactly 32 words per input and writes a status word followed by 128 output words per request. Records can be concatenated. Truncated input gives process exit 1. A nonzero status invalidates the entire output. The Khagola object exports `int kh_eval(const int64_t *in, int64_t *out)`. Both buffers must be correctly sized and nonoverlapping. Status 0 means success, 1 invalid request or failed assertion, 2 arithmetic limit, 3 loop limit. There is no silent rounding or fallback. Large inputs can exceed intermediate signed-64 products even if their final results would fit. The JSON and XML layer normalizes signed longitudes.

### Input offsets

| Words | Meaning |
|---|---|
| 0–1 | Sidereal Moon degrees as nonnegative numerator and positive denominator |
| 2–3 | Nonnegative elapsed daśā years, same format |
| 4 | 0 family, 1 zodiac, 2 triad, 3 star, 4 repeat, 5 tutorial |
| 5 | 0 angular, 1 mean15, 2 actual |
| 6–8 | For 1 or 2, elapsed and total birth-star ghatis multiplied by one common integer scale, then that scale |
| 9 | 1 selects minor only or 4 includes the three finer levels. Use 4 for chart requests |
| 10 | 0 for timing only or Lagna sign plus one for a chart |
| 11–26 | Degree pairs for Sun, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu |
| 27 | 1 for signs-only polarity with unassessed Moon and Mercury, otherwise 0 |
| 28–31 | Reserved, send zero |

### Output offsets, excluding stream status

Signs and graha IDs are zero-based. Graha order is Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu. Occupancy and aspect masks use the graha ID as bit position. Each sign has a nine-bit mask. Unused output words are zero.

| Words | Meaning |
|---|---|
| 0–4 | One-based birth and active pāda, savya bit, consumed years numerator and denominator |
| 5–10 | Birth deha, jiva, division, then active deha, jiva, division |
| 11–16 | Packed row, span, zero-based major slot, sign, start and end in years from birth-row origin. Subtract consumed years to get ages |
| 17–21 | Previous sign or 12, transition, one-based major table slot, minor offset, one-based minor table slot |
| 22–23 | Reserved |
| 24–43 | Up to four groups of five words. Each gives zero-based slot, sign, start numerator, end numerator, denominator. Add each fraction to the major start age |
| 44–67 | 12 occupancy masks then 12 aspect masks |
| 68–76 | Nine graha signs |
| 77–82 | Houses from Lagna, Moon and Sun, major lord, its sign and minor lord |
| 83–87 | Moon phase (0 unassessed, 1 waxing, 2 waning proxy), support, challenge, unknown, first-house dignity masks |
| 88–96 | Two selected anchor masks, both-affected bit, field, occupant, combined and joint polarities, two named counts |
| 97–104 | Vimshottari consumed numerator and denominator, major lord, major start and end before subtracting Vimshottari consumed, minor lord, minor bounds relative to its major in 120ths |
| 105 | Active row end before subtracting Kālachakra consumed |
| 106–125 | Five continuation options in policy order. Each gives next one-based pāda, first sign, second sign, transition |
| 126 | Relation minor to major at bit 0, converse at 2, nature at 4, adjusted nature at 7, body polarity at 10 and soul polarity at 13. Relations occupy 2 bits each and polarities 3 each |
| 127 | Major occupants and lord restricted to the first seven grahas |

Transitions 0–5 are absent, ordinary, manduki, markati, simhavalokana and unresolved. Polarities 0–4 are empty, support, challenge, unknown and mixed. Relations 0–3 are enemy, neutral, friend and same. Tutorial uses family continuation with natal anchors and 360 days per year. Other policies use active anchors and 146097/400 days per year.
