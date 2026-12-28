# Solar rashi–tithi and the Atharvana yoga question

## Source audit (digital witnesses, printed collation pending)

Mahadeva's Muhurtadipaka, 1.3, and his own explicit commentary establish
six pairs of solar signs and even tithis. This was formerly an unresolved
slot. The main text and commentary agree on the following:

2: Sagittarius, Pisces
4: Aquarius, Taurus
6: Cancer, Aries
8: Virgo, Gemini
10: Leo, Scorpio
12: Libra, Capricorn

The main verse excludes tithi 14 from the even series. The commentary
explicitly glosses the signs and ordinal values. The unproofread
Wikisource transcription of a quoted parallel line has an apparent
Ghata/Tauli discrepancy in the last pair; the selected implementation
follows the main verse and the author's direct gloss, not the parallel
quotation. No claim of independent manuscript collation. The absence
of a paksha restriction is implemented as a paksha-independent reading.
This is a raw traditional restriction for shubhakarya, not a complete
activity suitability or cancellation decision.

Sources:
- https://indike.org/pramana/in.astro.muhurta.nibandha.laghu.muhurtadipaka-mahadeva
- https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/
- https://sa.wikisource.org/wiki/मुहूर्तदीपकः

## Math and API

solar_rashi = floor(sidereal_sun_longitude / 30), zero-based Aries first.
This is not a lunar or regional calendar month. The canonical solar
longitude is in [0,360); exact boundary belongs to the next half-open
sign. The closed error envelope is evaluated through the common sectors
helper (wraparound included). Missing Sun or incompatible frame returns
unavailable. Noncanonical angles and negative error bounds reject.

The 12-entry tithi-ordinal vector (one-based within paksha) is
[6,4,8,6,10,8,12,10,2,12,4,2].
The profile stores zero-based allowed match sets. Generic rashi_tithi
operator supports tithi15 or tithi30 profile choices. The Cartesian
product of admitted solar signs and tithis is a conservative
overapproximation if their errors are correlated. Evaluate each tuple's
Boolean membership and use the existing rule-membership SVM to collapse
all/none/mixed. No new opcode or astronomical snapshot. Full applicability
and exceptions are deliberately not inferred.

Request example:
```js
{
  model: "lagadha",
  day: "915/62",
  chartType: "D9",
  rules: "muhurta-dipaka",
  ruleFields: "solar_dagdha",
  ruleContext: {ruleIdentities: true, coordinate_origin: "geocentric"},
  diagnostics: true
}
```

The record at ruleIdentitiesByProvider["muhurta-dipaka"].solar_dagdha
uses ["solar_rashi","tithi15"] dependencies. Context records explicitly
carry frame, coordinate origin, and the 12-equal-sidereal-sector basis.
Different solar longitudes in the same sign and identical admitted
tithis have equal rule keys, even if snapshot keys differ. No weekday,
calendar-month identity or activity input is needed for this raw rule.

## Atharvana source findings

CSU p2, section 2.8 explicitly associates yoga with midday Abhijit.
Section 2.11 contains yoga in a Bala muhurta activity context; its exact
syntax needs printed collation. Section 6.7 says Caturdashi should be
avoided even with a favorable nakshatra, which is an interaction, not
a specific star/tithi table. Section 6.11–12 gives the five weekday–tithi
class pairings. Section 7.11–15 describes four, then three, two, and
one electional factors according to time availability. Section 7.21–22
assigns yoga weight 32 but does not identify its calculation. The
named-muhurta yoga usage makes a further research hypothesis possible;
it does not prove that the weight-32 yoga is Abhijit, a weekday
combination, or the later nitya yoga. No change to the Atharvana yoga
output. These findings are textual observations, not scientific
endorsement of traditional outcomes.

Sources:
- https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p2.html
- https://www.csu-lucknow.edu.in/e-books/atharvajyotish/p4.html

## Tests

make classical-muhurta-test now runs both suites.
Executed committed source in isolated JS/SVM harness:
2936 new assertions; 6078 classical, 12956 multi-rule, 51 multi-rule
chart, 5499 Atharvana, 19 Atharvana integration, 40 shared engine,
2014 birth/intercalation: 29593 total.
Lagadha fixture day 915/62: Sun 28630/93 degrees, tithi 1,
solar_dagdha false. D9 with only this rule: 4 calls/1676 steps;
astronomical layers unchanged. Nine-provider sample now 8 calls/2529
steps. Empty selection adds zero VM work. No native C/WASM,
production Node HTTP or full CI run. No SS-specific code changed.
