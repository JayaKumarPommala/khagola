# Mālā's independent lunar Gocara and planetary friendship

## Source recovery and scope

Controlling prior active commit: 3fd67b77308c288b9289ac4231e7c5822ecc0d78. That branch already includes
the explicit comparative Cintamani compound friendship, Jupiter aspect,
Kalakalamrta Ashtami midpoint and cited Krakaca relief path. This pass
does not duplicate that work or attribute its external authorities to
Mala. Instead it recovers a distinct internally referenced lunar rule
from the uploaded 1892 Nirnaya Sagara Muhurtamala, Deccan College
accession 025268, with Mahesvara Bhatta's Saundaryabodhini commentary.

Inspected actual uploaded print pages (PDF page = printed page + 31):
- 1.77–78, p.20/PDF51: fixed papa Sun, Mars, Saturn, Rahu, Ketu;
  Jupiter/Venus saumya; bright-half Moon saumya, dark-half Moon papa;
  Mercury papa through association with a papa graha.
- 1.95–96, p.25/PDF56: fractional sign aspects; Jupiter's 5th/9th full.
- 2.44, p.39/PDF70: independently stated strong Moon and favorable
  performer Gocara; also explicit Cintamani citation. Neither is
  silently replaced by this field.
- 5.12, p.100/PDF131: ordinary Moon forward Vedha pairs, and
  commentary's exclusion of Mercury.
- 5.15–18, p.101/PDF132; continuation p.102/PDF133:
  exemptions, additional bright-half Moon positions, reverse Vedha,
  Kashyapa regional applicability and alternative origins.
- 5.22, p.103/PDF134: adverse contacts can spoil a favorable Moon;
  an adverse Moon in a benefic or great-friend Navamsa with
  Jupiter's aspect can give favorable indication. Crucially,
  commentary reads: अधिमित्रलक्षणं विवाहप्रकरणे वक्ष्यति ।
  (definition of Adhimitra will be stated in the marriage chapter).
- 7.8–9, p.137/PDF168: directional natural friendship table.
- 7.10, p.138/PDF169: explicitly gives temporary friendship and
  all six compound classifications. Commentary specifies 12th,
  3rd, 10th, 4th, 2nd and 11th; others including first and fifth
  are the alternative set. Distinct planets in same sign are
  temporary enemies under this reading; self remains own.

Printed passage evidence is checked; computational tier remains
source_based_reconstruction, not full printed corpus authentication.
No Cintamani or Jataka Parijata provider is used by this Mālā field.

## Independent tables and conventions

Ordinary forward Moon Vedha rows, one-based relative sign:
1→5, 3→9, 6→12, 7→2, 10→4, 11→8.
Reverse rows use ordinary inverse relationship.
Bright-half additions from 5.16 (धनधर्मसुतेष्वपि ...):
2→5, 9→8, 5→4. The first is deliberately NOT Cintamani's 2→6.
A contrast fixture establishes ordinary forward valence on the
same snapshot is adverse for Mālā and favorable for Cintamani
when Moon occupies natal-relative 2 in bright half and an eligible
blocker occupies natal-relative 5, but not 6.
Three explicit origin policies:
- mala_narada_natal: count both directions from natal Moon sign.
- mala_kashyapa_planet: count from the transiting Moon's sign.
- mala_kashyapa_outside_no_vedha: selected outside-region opinion.
Regional applicability remains caller selected. No modern geography
mapping or Cintamani mixed-origin opinion imported.

The complete 7x7 natural table is stored under Mālā's own witness,
in Sun Moon Mars Mercury Jupiter Venus Saturn order:
OFFNFEE / FONFNNN / FFOEFNN / FENONFN / FFFEOEN /
EENFNOF / EEEFNFO. F friend, N neutral, E enemy, O own diagonal.
Temporary friend houses 2,3,4,10,11,12.
All six compound cells:
natural friend + temporary friend → great_friend;
natural friend + temporary enemy → neutral;
natural neutral + temporary friend → friend;
natural neutral + temporary enemy → enemy;
natural enemy + temporary friend → neutral;
natural enemy + temporary enemy → great_enemy.
No node friendship, no numeric Bala score.
For lunar 5.22, direction is explicitly reconstructed as Moon-to-D9
lord, temporary relation from current lunar D1 to lord D1. Admitted
lunar D1 and D9 derive from same D9 cell. Own not great_friend.
The text supports the relationship definition; this specific reference
direction and projection remain declared computational choices.

Use shared source-neutral runtime/muhurta-relation-math.cjs for relative
sign, temporary/compound relation and aspect arithmetic. Cintamani
calls the same temporary/compound operators with its own selected
authority table. Tables and semantic identities are separate.

Mālā nature in this policy is paksha based (not the external
Ashtami midpoint nor Cintamani's unresolved eighth tithis). Mercury
association uses same-sign contact with the general list of papa
bodies in 1.77–78, including nodes; conditional lunar nature follows
paksha. This differs from the narrower Varaha four-subject reading
used in Cintamani. Moon cannot contact itself. Enclosure requires
distinct adjacent malefic bodies. Vedha excludes Mercury; adverse
contacts do not. Current sign geometries are declared reconstructions,
not angular conjunction orbs. Jupiter aspect uses 1.95–96 fractions
with trinal full override. Full-only and nonzero are selected
thresholds; the text does not specify the threshold in 5.22.
No automatic import of Kalakalamrta or full Shadbala.

## API

One opt-in field: mala_moon_gochara_522 (semantic
mala_522_native_current_sign_lunar_gochara).
Example request with synthetic input:

```js
const L=require('./runtime/lagadha.cjs')
const out=L.muhurta({day:'7',modules:[{
 id:'mala',fields:['mala_moon_gochara_522'],
 inputs:{
  janmaRashi:{index:0,frame:'conventional_equal_sidereal',
   convention:'equal_sidereal_12_v1',source:'independently established natal sign'},
  malaMoonGocara:{
   policy:'mala_522_current_sign_d9',
   vedha:'mala_narada_natal',aspect:'full_sign',
   source:'explicit selected reconstruction'
  }
 }
}],ruleContext:{ruleIdentities:true}})
```

Planetary positions must be supplied by the chosen compatible snapshot
provider or as valid positions through existing APIs. Incomplete
evidence can leave a result unavailable; a decisive condition can
determine a branch. Admitted cells/sign sets preserve uncertainty
with conservative marginal combinations. The trace includes row,
direction, Vedha, nature, malefic contacts, D9 lord, temporary and
compound relationship, Jupiter aspect and lunar valence. No second
astronomical snapshot. The result is an independent traditional
current-sign lunar indication, not total Bala, full performer Gocara,
general activity suitability or an empirical forecast. No automatic
Krakaca cancellation from this field. The already implemented cited
Cintamani 1.41 relief remains independent. Mālā 5.20–21 timing and
5.29 emergency fortnight-start assessment are separate outstanding
conditions, as is Mālā's complete strength/performer-Gocara definition.

## Verification

Tested candidate f38ffbb5760a3bc4a32f0854d006747ff1d4c45c. Entire 30-suite selected regression and
completion audit passed in the isolated JavaScript/SVM harness:
224,713 assertions = 217,016 prior + 7,692 new Mālā assertions +
5 expanded manifest dependency assertions. 143 source files checked
against the pinned Git blob identities, zero mismatches.
New suite tests/muhurta-mala-lunar-gochara.cjs:
6,916 Vedha checks; 740 friendship/D9 checks; 16 modifier/uncertainty
checks; 10 adapter checks; 10 actual facade/Adhimitra integration.
Existing Cintamani Gocara 20,852 and Cintamani geometry 15,331
passed in full; architecture 645 (prior 640). No runtime change to
the existing Cintamani rule tables or judgments.
Six-work 242 executable, 283 registered = 242 + 10 metadata + 31
pending; Mālā 31 executable; 23 named judgments, 153 activity-role
fields, 46 plans, 30 suites. Cintamani 17 registered reference fields;
combined subtotal 300, not entire system. No new SVM opcodes.
Native checkout still DNS-blocked, native cold-load/CI, full printed
collation and empirical validation remain distinct gates.
Completion false; SS, Aryabhatiya and Mahabharata parked.
