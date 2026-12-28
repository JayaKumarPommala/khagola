# Continuous SS observer geometry and Lagna

The opt-in observer model `ss-continuous` extends the existing frozen daily
observer adapter without changing the native graha phases, SVM opcodes,
or traditional rule definitions. It computes an eastern horizon/ecliptic
intersection, a continuous solar altitude function, meridian transits,
sunrise/sunset brackets, and seven pairs of shadow-threshold brackets.

## Example

```js
const K = require('../runtime/sky.cjs')
const engine = K.create({
  model: 'ss-full-gretil',
  epoch: {
    dateTime: '-003101-02-18T00:00:00',
    calendar: 'julian',
    clock: 'local_mean',
    earth: {longitude: '75.78'}
  }
})
const r = engine.birth({
  birth: {dateTime: '2026-12-27T01:32:40-06:00'},
  earth: {latitude: '32.81', longitude: '-96.95'},
  chartType: 'all',
  observerGeometry: {
    model: 'ss-continuous',
    witness: 'GRETIL_NUMBER_WORDS',
    ayanaSign: 1
  },
  rules: ['atharvana', 'muhurta-cintamani', 'siddhantic-yoga'],
  ruleFields: {
    atharvana: ['vara', 'tithi', 'karana', 'muhurta'],
    'muhurta-cintamani': ['siddha_tithi'],
    'siddhantic-yoga': ['nitya_yoga']
  },
  diagnostics: true
})
```

The same observer config may instead be supplied at
`ruleContext.observerGeometry`, but not at both locations. The existing
`ss-tabular` rule observer remains the frozen daily option. Continuous
observer mode requires an explicit native SS provider, configured civil
epoch, birth instant and observer coordinates; otherwise geometry is
unavailable. A supplied Lagna and automatic Lagna cannot be mixed.
A witness conflicting with a witness-specific astronomical provider
is rejected. `scope: 'lagna'` computes only the instant geometry
(one model geometry evaluation), not sunrise, transit or shadow events.

## Geometry and certification

With native model day t, civil Julian date J, east longitude L, and the
source sayana mean Sun M, the declared rotation is
theta = (M(t) + 360 frac(J + L/360)) mod 360.
This is a native mean-solar rotation reconstruction, **not** a modern
UT1 sidereal-time calculation. The moving source sayana solar longitude
and fixed source obliquity are evaluated at every trial time. The solar
equatorial unit vector is (cos(lambda), sin(lambda) cos(epsilon),
sin(lambda) sin(epsilon)). The altitude sine is the dot product with
the local zenith. This is spherical geometry using the native longitude,
not a new textual reconstruction of all historical rising procedures.

For ascendant longitude, a = cos(phi) cos(theta),
b = cos(phi) sin(theta) cos(epsilon) + sin(phi) sin(epsilon).
The intersection satisfies a cos(lambda) + b sin(lambda) = 0.
The eastern branch is selected by checking the eastward component;
a degenerate or uncertainty-sensitive branch returns unavailable or
underdetermined. The source ayana is subtracted to project Lagna into
the same nirayana frame as the native bodies. Numerical angular bounds
are propagated to sign, nakshatra and pada certainty. D1 and D9 also
expose ascendant_sign_status; other varga classifications are nominal.

Upper/lower transit brackets use monotone unwrapped hour angle locally.
For the altitude search, a cell of radius r can be excluded if
abs(f(mid)) > 7 r + e, where f is altitude sine minus the selected
threshold and e is the declared evaluation envelope. Remaining cells
are bisected at the requested tolerance, merged into candidate
intervals and checked for opposite endpoint signs and a stable
derivative direction. For the native rotation, theta' differs from
2 pi radians/day by less than 0.02, and solar unit-vector speed is
below 0.02/day. The nominal rotation derivative changes by less than
50/day^2; the implemented derivative margin includes these effects
and the declared evaluation uncertainties. The resulting uniqueness
and completeness statements are conditional on the model and numerical
envelope, not guarantees of observational accuracy or a formally
certified interval-arithmetic transcendental library. Binary64
trigonometry is used; exact rational arithmetic retains event times
and phase reduction. Tangencies, ambiguous branches, budget exhaustion
and unavailable/polar crossings are not turned into synthetic events.

The sunrise adapter emits only intervals whose membership and weekday
are stable across the event brackets. Daylight division and shadow
events are passed to the existing Atharvana rules only when membership
is stable. All seven pairs must exist and be disjoint before a complete
14-crossing shadow sequence is emitted. The continuous report has
per-rotation threshold statuses; it is not passed as frozen-declination
input to the legacy gnomon rule. For shadow-based muhurta, select
`ruleInputs.atharvana.muhurtaPolicy: 'atharvana_shadow_brackets'`
when using the multi-rule interface.

Options: `tolerance_days` defaults to 1/86400 (one second of terminal
cell width; merged crossing intervals can be wider); `budget` defaults
to 50000 search cells; `sine_error_bound` defaults to 1/100000000;
`angle_error_deg` defaults to 1/10000000 degree. The altitude threshold
defaults to geometric center horizon 0 degrees. A custom
`horizon_altitude_deg` in [-5,5] degrees selects a fixed geometric
threshold, not a refraction or atmospheric model. Explicit exact
decimal/fraction strings are recommended for numerical options.

## Verification (December 27, 2026, 01:32:40 CST; 32.81 N, 96.95 W)

Native GRETIL SS, positive ayana-sign selection:
- Lagna 181.315260 degrees nirayana (Libra 1.315260 degrees); D1 and D9
  Libra; all 16 supported vargas populated.
- Native tropical ascendant 158.3997938483276 degrees; Swiss Ephemeris
  2.10.03 houses_armc using the **same** theta 64.51197010346895 degrees,
  latitude 32.81 and obliquity 24 agrees to better than 1e-10 degree.
  This checks the geometry, not the historical sky.
- Sunrise 07:03:59 CST, upper transit 12:16:36 CST,
  sunset 17:28:51 CST on December 27. The enclosing sunrise weekday
  at the test instant remains Saturday.
- Swiss Ephemeris 2.10.03 modern Moshier geometric center
  (no refraction), same civil date and coordinates: sunrise
  07:33:23, transit 12:28:58, sunset 17:24:36 CST.
  Modern Lahiri ascendant 174.476389 degrees at the test instant.
  Native and modern rotation/ayana conventions differ, and no
  correction was fitted to close those differences.
- Full continuous report: 862 geometry evaluations, 1138 search
  cells; ascendant-only report: one geometry evaluation. Full-planet
  chart with all vargas and three selected rule providers:
  15006 VM instructions (host observer work excluded).

Run `make continuous-observer-test`. New observer tests passed 1552
assertions; selected pending-geometry, full-planet chart, multi-rule
chart, shared-engine and birth-time regressions passed 2283 more
assertions (3835 combined). Tests were executed using the isolated JS
module harness with committed sources; independent Swiss Ephemeris
comparison was executed locally. Production Node process, C/WASM and
full CI were not rerun in this step.
