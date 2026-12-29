'use strict'
// Independent catalogue-only commentary witness; no imported rules.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Unidentified commentary author; base Padavī witness not established",
  "edition": "British Library EAP908/1/5/19, muhoortha padavi vyagyanam; Sanskrit in Malayalam script, 179 TIFF images, catalogue dates 1300–1399 CE; dating/identity not independently collated",
  "source_tier": "catalog_only",
  "sources": [
    "https://searcharchives.bl.uk/catalog/040-003724918",
    "https://eap.bl.uk/archive-file/EAP908-1-5-19"
  ],
  "fields": {
    "text_identity": {
      "kind": "pending",
      "note": "Identify the base text and commentary by incipit/colophon. Do not associate with Puruṣottama, Subrahmaṇya or EAP1320 from title alone."
    },
    "commentary_transcription": {
      "kind": "pending",
      "note": "179 images located; direct image viewer inaccessible in this retrieval environment. No transcription or page authentication claimed."
    },
    "rule_extraction": {
      "kind": "pending",
      "note": "No borrowed calendar or electional rules. Await independent transcription and collation."
    }
  }
})
const manifest=C.manifest("muhurta-padavi-eap908","padavi","eap908",profile,[],"active")
module.exports={profile,manifest,adapter:{}}
