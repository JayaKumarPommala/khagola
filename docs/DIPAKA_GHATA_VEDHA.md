# Dīpaka Ghāta, Pañcaśalākā and Abhijit

This extends the Lagadha-backed Muhurta Shastra engine. No new astronomy,
SVM opcodes, version negotiation or pipeline work. All six new Dīpaka
fields require explicit field selection (or fields:'all'); ordinary
default selections retain their prior field list. No new source collation
in this pass; implement the previously accepted corrected fixture
contract, with explicit provisional and candidate source tiers.

## Ghāta (digital passage 3.56)

Four independent raw predicates, never a composite suitability judgment.
Natal sign 0..11 (Meṣa first), with caller-supplied independent source,
matching sidereal frame and explicit equal_sidereal_12_v1 convention.
The optional natal status must be determined. Current tithi class is
zero-based (tithi ordinal - 1) mod 5. Both pakṣas apply. Current star
uses 27 sectors (Śravaṇa=21); current lunar sign uses 12 equal sectors.
All admitted classifications are tested with the existing SVM membership
operator; mixed membership yields underdetermined.

tithi:    [0,4,1,1,2,4,3,0,2,3,2,4]
weekday:  [0,6,1,3,6,6,4,5,5,2,4,5]
star27:   [9,12,14,16,18,21,19,26,1,3,5,8]
moonSign: [0,4,8,1,5,9,2,6,3,7,10,11]

Weekday requires ghataVaraPolicy:'digital_weekday_candidate' AND
the existing explicit Dīpaka shifted weekday geometry (dipakaVara).
The entire weekday vector remains candidate pending printed collation,
including the two consecutive Venus entries. No sunrise/civil weekday
fallback. Missing candidate selection or geometry returns unavailable.
Other tables are digital_transcription_provisional.

## Pañcaśalākā

Explicit vedha28 input requires convention:
ashvini_first_28_abhijit_after_uttarashadha, star 0..27, transitStars
array, Boolean transitsComplete, source and mode. This is a separate
discrete star order, not inferred from the canonical 27-star index.

- explicit_text_attested: [3,21] Rohiṇī–Abhijit only; 2 vertices.
  Unknown edges are unavailable for complete nonempty transit sets
  without an attested match. Incomplete set without match is
  underdetermined; a known match is true even if incomplete. Complete
  empty transit set is false.
- geometric_reconstruction: 14 disjoint pairs from the accepted
  candidate table, a fixed-point-free involution. This is a candidate
  pairing table, not proof of the geometry or the original printed plate.
  Complete transit sets yield determined Boolean results under this
  mode. attested_match still refers ONLY to the explicitly named pair.
- secondary_completion and printed_diagram_collated: unavailable until
  separately sourced and collated. No invented source attribution.

Graph checks use generic host integer/set operators; indexed Ghāta
and overlay membership use existing SVM rule-membership kernel.

## Abhijit

Explicit abhijitPolicy:
final_quarter_uttarashadha_first_fifteenth_shravana.
Equal-sector candidate angular overlay [830/3,2528/9) degrees,
width 38/9 degrees (4 degrees 13 minutes 20 seconds). Exact rational
interval operations test the closed angular uncertainty enclosure
against the half-open named interval, including wraparound. The
overlay does not modify the standard 27-sector nakshatra or create
an exclusive 28-star input for vedha. Printed collation outstanding.

## Example

```js
const L=require('./runtime/lagadha.cjs')
const result=L.muhurta({
 day:'915/62',
 modules:[{id:'dipaka',fields:[
  'ghata_tithi','ghata_nakshatra','ghata_candra',
  'pancashalaka_vedha','abhijit_overlay'
 ],inputs:{
  janmaRashi:{index:5,frame:'conventional_equal_sidereal',
    convention:'equal_sidereal_12_v1',source:'caller natal classification'},
  vedha28:{convention:'ashvini_first_28_abhijit_after_uttarashadha',
    star:3,transitStars:[21],transitsComplete:true,
    mode:'explicit_text_attested',source:'caller discrete classification'},
  abhijitPolicy:'final_quarter_uttarashadha_first_fifteenth_shravana'
 }}],
 ruleContext:{ruleIdentities:true}
})
```

The caller must use the actual snapshot frame and attest all supplied
inputs; the example is illustrative, not observational evidence.
Rule identities distinguish natal and current classification sets,
weekday policy, graph mode/completeness, overlay mode/admitted values.
No cross-tradition borrowing. Source tier and computational status
remain separate.

## Reproducibility and remaining constraints

Eight selected suites passed against commit 57f5113 in an isolated
CommonJS/SVM harness using actual repository sources, simulated module
loading/FS and SHA256 checked against the abc vector:
new Ghata/Vedha/Abhijit 4606 (tithi 720, weekday 170, star/sign 468,
guards 12, graph 3204, overlay 20, integration/precision 12);
architecture 281; extension 35; Dipaka windows 25425; cycles 3095;
classical 8162; solar Dagdha 2936; shared engine 40. Total 44580.
Exact decimal values 81.000000000000000001 and 81.000000000000000002
produce distinct cache keys; equivalent fraction/decimal normalize.
No new versioning. Native Node v22 is available in the container,
but GitHub checkout fails DNS resolution, so native repository tests
and full CI are not claimed. Run make dipaka-ghata-test and
make muhurta-engine-test on a real checkout.

Execution remains sequential in requested module order, one original
immutable prepared astronomical context, no intermodule output
transfer. Vidyamadhaviya is a separate reference profile using the
common evaluator; Atharvana and Cintamani remain independent reference
providers on the existing rules API. Six active work families unchanged.
No SS development. Full Dīpaka verse coverage, printed weekday reading,
graph plate, other source extraction and complete typed pipeline pending.

## Focused contract and evidence hardening

The candidate table is unchanged. Each of its fourteen edges now records
a Dīpaka-specific evidence tier and a separate list of comparative sources.
The explicit Rohiṇī–Abhijit edge is the only one assigned
digital_text_attested for Dīpaka. The remaining thirteen retain
geometric_reconstruction as their Dīpaka tier.

Muhūrta Cintāmaṇi Marriage verse 54 (digital 6.56) and its commentary
name the eight five-line pairs. The commentary explains that the eight
are selected because of the eleven marriage nakṣatras considered
appropriate, not because a fourteen-edge graph is impossible.
The comparative five-line pairs are [3,21], [1,16], [4,20], [9,22],
[12,26], [14,24], [6,18], [11,27].
Four additional candidate pairs [0,10], [5,19], [7,17], [13,25]
occur in the seven-line graph (Marriage 55, digital 6.57); that is
cross-graph comparison only, not evidence for five-line membership.
[2,15] and [8,23] have no comparative attestation in these reviewed
passages. These are not claims of absence from all literature.
Sources: https://jainqq.org/booktext/Muhurt_Chintamani/002342
and https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6 .
No printed Dīpaka diagram collation or promotion of candidate edges.
The returned partner_evidence is separate from the graph mode and
attested_match. A secondary or printed execution mode remains disabled.

The Ghāta tithi class is derived from the canonical phase, not accepted
as a caller ordinal; an attempted class override in the public module
API is rejected, as is an out-of-domain indexed predicate input.
The common 27-star classifier rejects an explicitly incompatible
nakṣatra convention or frame, and its cache key includes those supplied
declarations. The normal sky snapshot remains canonical 27-star.
The lunar rāśi is computed from the compatible framed Moon longitude;
natal rāśi independently supplies frame, convention and provenance.

For an unattested edge with a complete nonempty transit set, the
partial graph returns raw_match:null, attested_match:false,
status:unavailable, graph_complete:false, reason:unattested_edge_coverage.
A complete empty transit set is determined false; missing transit data
has raw_match:null, attested_match:null, graph_complete:null,
status:unavailable, reason:explicit_28_star_input_required.
One arcsecond on either side of each Abhijit endpoint, and a two
arcsecond uncertainty enclosure there, are now explicit tests.

The requested additional version-management layer remains deferred.
Cache reuse requires an exact registered contract and is scoped to one
immutable snapshot within one request. No persisted or cross-process
cache or typed output pipeline is enabled. Module selection remains
sequential in request order. The existing API rejects unknown families,
unknown/duplicate witnesses and witness arguments for single-witness
families. The reference-provider placements and mirror parity checks
remain as documented above and in MUHURTA_ENGINE.md.

Reverified eight selected suites at 451a703 in the isolated JavaScript/SVM
harness: 4633 Ghata/Vedha/Abhijit/precision assertions (720 tithi, 170
weekday, 468 star/sign, 17 guards, 3216 graph, 28 overlay, 14 integration
and precision), 281 architecture, 37 extension, 25425 windows, 3095 cycles,
8162 classical, 2936 solar Dagdha, 40 shared engine. Total 44609, of
which 29 are new assertions relative to 57f5113. No new textual rule,
SVM opcode or astronomy model. Native Node v22.16.0 was available but
git ls-remote to GitHub failed DNS resolution. Native checkout,
cold-loading, production CI and printed Dīpaka collation remain pending.
EAP1320 remains catalog-only.
