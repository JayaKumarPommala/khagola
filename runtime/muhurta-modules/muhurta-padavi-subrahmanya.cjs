'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Subrahmaṇya of Māttūr",
  "edition": "Independent Māttūr work; 43 verses in Sarma p.61, 44 in bibliography p.154; exact witness count unresolved; composition 1531 CE reported",
  "source_tier": "catalog_only",
  "sources": [
    "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf",
    "https://vmlt.in/ncc/39?page=129",
    "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=76",
    "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=169",
    "https://historyofmaths.in/explainers/katapayadi/",
    "https://www.numdam.org/item/10.24033/rhm.167.pdf#page=5"
  ],
  "fields": {
    "calendar_rules": {
      "kind": "pending",
      "note": "Do not copy Puruṣottama's quoted opening rule; independent witness required."
    },
    "activity_rules": {
      "kind": "pending"
    },
    "calendar_boundary": {
      "kind": "pending",
      "note": "No solar-month or transition ownership policy inferred from region."
    },
    "witness_count_variants": {
      "kind": "metadata",
      "verse": "Sarma 1972 pp.61,154; bibliography entry Muhūrtapadavī III and C I",
      "source": "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=169",
      "value": [
        "43 verses (historical narrative p.61)",
        "44 verses (bibliography p.154; commentary verse-count restoration proposed)",
        "P. 913, P. 215 to 22-A; C I MSS 12576, L.865, L.1103-A, L.5352-C, Azhvancheri List 81"
      ],
      "note": "No single denominator selected and no numerical rule imported from Puruṣottama."
    },
    "commentary_chronogram": {
      "kind": "padavi_commentary_chronogram",
      "verse": "Anonymous commentary C I, introductory verse 1, quoted in Sarma 1972 pp.61–62,154",
      "source": "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=76",
      "source_tier": "secondary_quote_provisional",
      "research_only": true,
      "notation_reference": "https://historyofmaths.in/explainers/katapayadi/",
      "readings": {
        "composition": {
          "phrase": "vṛddhiṃ dheyād dhitāya",
          "selected_consonants": [
            "v",
            "dh",
            "dh",
            "y",
            "dh",
            "t",
            "y"
          ],
          "expected": "1691994",
          "reading_status": "reported_reading",
          "meaning": "Kali-day number reported by Sarma; date 1531 CE is his attribution, not an independently converted engine date."
        },
        "proposed_count": {
          "phrase": "vagha",
          "selected_consonants": [
            "v",
            "gh"
          ],
          "expected": "44",
          "reading_status": "editorial_restoration_proposal",
          "meaning": "Sarma's proposed restoration for missing syllables in the commentary; not an attested original verse count."
        }
      },
      "note": "Apply independently attested standard Kaṭapayādi notation only to the supplied fixed witness readings. Final vowel-bearing consonants segmented explicitly; no full Sanskrit parser, no era conversion, and no native electional rule. The reported 43/44 conflict remains unresolved."
    }
  }
})
const manifest=C.manifest("muhurta-padavi-subrahmanya","padavi","subrahmanya",profile,["padaviChronogram"],"active")
const adapter={evaluate:({o,d,meta,out,key})=>{if(d.kind==='padavi_commentary_chronogram'){out.results[key]={...require('../padavi-chronogram.cjs').evaluate(o,d),...meta};return true}return false}}
module.exports={profile,manifest,adapter}
