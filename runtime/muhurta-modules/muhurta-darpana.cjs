'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Lālamaṇi (selected independent witness)",
  "edition": "Jammu manuscript, 60 scans, Source Library / Internet Archive; verse images not yet inspected",
  "source_tier": "catalog_only",
  "sources": [
    "https://indike.org/pramana/in.astro.muhurta.nibandha.pracina.vidyamadhaviya",
    "https://vmlt.in/ncc/21?page=22",
    "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/india/pramANa-studies/polity/polity_kane-1930/18/",
    "https://sourcelibrary.org/book/muhurta-darpanam-lalmani-lalmani",
    "https://www.scribd.com/document/767861965/Catalogue-of-the-Sanskrit-Manuscripts-In",
    "https://books.google.com/books/about/Catalogue_of_the_Sanskrit_Manuscripts_in.html?id=AVGDs12nfDkC",
    "https://sourcelibrary.org/book/muhurta-darpanam-lalmani-lalmani/chapter/10-chapter-on-auspicious-timing-for-trade-and-commerce?lang=nl",
    "https://jainqq.org/booktext/Catalogue_Of_Sanskrit_And_Prakrit_Manuscripts_Part_15_Romanized/018088",
    "https://jainqq.org/explore/018094/547",
    "https://vmlt.in/ncc/26?page=101"
  ],
  "fields": {
    "text_identity": {
      "kind": "pending",
      "note": "Lālamaṇi witness selected from catalogue; not Vidyāmādhava alias. Manuscript title and colophon collation pending."
    },
    "calendar_rules": {
      "kind": "pending"
    },
    "activity_rules": {
      "kind": "pending"
    },
    "cancellation_rules": {
      "kind": "pending"
    },
    "travel_rules": {
      "kind": "pending",
      "note": "Catalogue locates travel chapter at scan 37; verse extraction pending."
    },
    "trade_rules": {
      "kind": "pending",
      "note": "Catalogue locates trade chapter at scan 54; verse extraction pending."
    },
    "agriculture_rules": {
      "kind": "pending",
      "note": "Catalogue locates agriculture chapter at scan 56; verse extraction pending."
    },
    "ulwar_witness_colophon": {
      "kind": "metadata",
      "verse": "Peterson 1892, catalogue no.1904; extract 544, printed p.208, vv.1–2 and 73–77",
      "source": "https://www.scribd.com/document/767861965/Catalogue-of-the-Sanskrit-Manuscripts-In",
      "value": [
        "Lālamaṇi son of Jagadrāma, grandson of Gaṅgārāma",
        "Alarkapura",
        "Miśrākhya-prakaraṇa identified as chapter 13",
        "Colophon transcription saṃvat 1912"
      ],
      "note": "Independent Alwar witness; do not treat its colophon date as composition date or merge its chapter numbering with the Jammu manuscript."
    },
    "trade_preview_candidates": {
      "kind": "metadata",
      "verse": "Jammu witness scan 54, trade chapter opening; modern translation preview only",
      "source": "https://sourcelibrary.org/book/muhurta-darpanam-lalmani-lalmani/chapter/10-chapter-on-auspicious-timing-for-trade-and-commerce?lang=nl",
      "source_tier": "translation_preview_unverified",
      "value": [
        "Candidate lunar-star subset: Jyeṣṭhā, Viśākhā, Svātī, Punarvasu, Puṣya, Śravaṇa",
        "Candidate solar signs: Vṛṣabha, Siṃha, Tulā, Mithuna",
        "Other conditions mention tithi group and planetary ascendance; exact Sanskrit, input definitions and conjunction logic not established"
      ],
      "note": "Extraction queue only; not a source-confirmed rule or an executable predicate. Sanskrit scan and independent collation required."
    },
    "additional_manuscript_leads": {
      "kind": "metadata",
      "verse": "RORI Jodhpur catalogue part XV entry 1735; Kota catalogue part XXV entry 4413 vicinity; NCC XXVI p.240",
      "source": "https://jainqq.org/booktext/Catalogue_Of_Sanskrit_And_Prakrit_Manuscripts_Part_15_Romanized/018088",
      "value": [
        "Jodhpur collection 32345 (Lālamaṇi), catalogue entry 1735",
        "Kota catalogue lists Muhūrtadarpaṇa by Lālamaṇi son of Jagatrāma; exact shelf identifier needs page collation",
        "NCC lists additional Allahabad descriptive catalogue IV.3741"
      ],
      "note": "Acquisition leads, not verse evidence. Keep catalogues and manuscript witnesses independent."
    }
  }
})
const manifest=C.manifest("muhurta-darpana","darpana","lalmani-jammu",profile,[],"active")
const adapter={}
module.exports={profile,manifest,adapter}
