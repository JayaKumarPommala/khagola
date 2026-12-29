'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Viṭṭhalanātha (Viṭṭhala Dīkṣita)",
  "edition": "1935 Nirṇaya Sāgara print, catalogued partial transcription",
  "source_tier": "catalog_only",
  "sources": [
    "https://indike.org/pramana/in.astro.muhurta.nibandha.madhya.pascima.muhurtakalpadruma",
    "https://indology.info/NGMCP-Descriptive-Catalogue/B%20340-35%20Muh%C5%ABrtakalpadruma.html",
    "https://en.wikisource.org/wiki/Page:Sewell_Dikshit_The_Indian_Calendar_(1896)_proc.djvu/51",
    "https://searcharchives.bl.uk/catalog/040-003321153",
    "https://ci.nii.ac.jp/ncid/BA88184921",
    "https://www.uou.ac.in/sites/default/files/slm/DVS-104.pdf#page=120"
  ],
  "fields": {
    "calendar_rules": {
      "kind": "pending"
    },
    "activity_rules": {
      "kind": "pending",
      "note": "Attributed door-cakra subset from secondary UOU table; complete primary electional rules pending."
    },
    "cancellation_rules": {
      "kind": "pending"
    },
    "regional_year_remainder": {
      "kind": "pending",
      "verse": "Opening verse 3, NAK 4/985 fol. 1v",
      "source": "https://indology.info/NGMCP-Descriptive-Catalogue/B%20340-35%20Muh%C5%ABrtakalpadruma.html",
      "note": "Manuscript catalogue excerpt suggests Śaka plus twelve, remainder modulo sixty, and a regional nine-offset. Transcription flagged uncertain; no era conversion, indexing or northern rule activated. Retained separately from quoted Ratnamālā calculation; no inference that they are equivalent."
    },
    "samvatsara_opening_names": {
      "kind": "metadata",
      "verse": "Opening verse 4, NAK 4/985 fol. 1v",
      "source": "https://indology.info/NGMCP-Descriptive-Catalogue/B%20340-35%20Muh%C5%ABrtakalpadruma.html",
      "value": [
        "Prabhava",
        "Vibhava",
        "Śukla",
        "Pramoda",
        "Prajāpati",
        "Aṅgirā",
        "Śrīmukha",
        "Bhāva",
        "Yuvā",
        "Dhātā"
      ],
      "note": "First ten explicitly transcribed names only. Catalog excerpt, not full 60-year table or calendar evaluator."
    },
    "quoted_ratnamala_year": {
      "kind": "kalpadruma_quoted_year",
      "verse": "NAK 4/985 fol. 50v3–51r7, post-colophon Ratnamālā quotation 1",
      "source": "https://indology.info/NGMCP-Descriptive-Catalogue/B%20340-35%20Muh%C5%ABrtakalpadruma.html",
      "source_tier": "catalog_excerpt_provisional",
      "attribution": "Śrīpati, Ratnamālā; quoted after colophon, not asserted to be Viṭṭhala's own rule",
      "corroboration": "https://en.wikisource.org/wiki/Page:Sewell_Dikshit_The_Indian_Calendar_(1896)_proc.djvu/51",
      "constants": {
        "multiplier": 22,
        "addend": 4291,
        "divisor": 1875,
        "cycle": 60
      },
      "note": "Explicit current Śaka year supplied by caller. Historical calendar reference corroborates quotient addition. Return raw remainder and explicitly normalized one-based ordinal, not an inferred date or regional calendar. Manuscript/printed collation pending.",
      "research_only": true
    },
    "quoted_door_cakra_sector": {
      "verse": "Attributed Muhūrtakalpadruma passage in UOU DVS-104, printed p.116, kapāṭacakra table",
      "kind": "relative_cycle_category",
      "semantic": "kalpadruma_quoted_door_cakra_sector",
      "source": "https://www.uou.ac.in/sites/default/files/slm/DVS-104.pdf#page=120",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "sun_moon_relative",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "partition": [
        [
          "head",
          4
        ],
        [
          "corners",
          8
        ],
        [
          "door_frame",
          8
        ],
        [
          "threshold",
          3
        ],
        [
          "center",
          4
        ]
      ],
      "activity": "door_installation",
      "source_witness_id": "uou_dvs104_attributed_excerpt",
      "note": "Secondary teaching-text table explicitly gives 4+8+8+3+4; inclusive solar-origin order and canonical 27-star projection declared reconstruction. PDF page image retrieval failed; indexed table only, not authenticated 1935 print or actual construction advice. Sector sequence in UOU DVS-104 printed page 116 is head, corners, frame, threshold, center. Source attributes this passage to Kalpadruma but does not identify a primary verse. Inclusive count from Sun, no compass orientation or result prediction inferred. No cross-cakra label borrowing.",
      "attribution": "Uttarakhand Open University DVS-104 (2021), attributed quotation, printed p.116; primary edition uncollated."
    }
  }
})
const manifest=C.manifest("muhurta-kalpadruma","kalpadruma","vitthala-selected-catalog",profile,["kalpadrumaYear"],"active")
const adapter={evaluate:({o,d,meta,out,key})=>{if(d.kind==='kalpadruma_quoted_year'){out.results[key]={...require('../kalpadruma-year.cjs').evaluate(o,d),...meta};return true}return false}}
module.exports={profile,manifest,adapter}
