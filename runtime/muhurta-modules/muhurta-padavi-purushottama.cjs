'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Puruṣottama of Māttūr",
  "edition": "36-verse work, 1952 C. K. Vasudeva Sharma edition identified by K. V. Sarma; computational subset from 1955 edition quotation, attribution provisional by matching incipit",
  "source_tier": "secondary_quote_provisional",
  "sources": [
    "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf",
    "https://www.rarebooksocietyofindia.org/book_archive/196174216674_10153030067961675.pdf#page=168",
    "https://gpura.org/item/1952-muhurthapadavi",
    "https://artifacts.keraladigitalarchive.org/public/1952-muhurthapadavi/1952-muhurthapadavi.pdf",
    "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
    "https://artifacts.keraladigitalarchive.org/public/1952-muhurthapadavi/1952-muhurthapadavi.pdf#page=15"
  ],
  "fields": {
    "calendar_rules": {
      "kind": "pending",
      "note": "Remaining calendrical rules outside the four explicitly quoted lunar predicates are pending."
    },
    "activity_rules": {
      "kind": "pending"
    },
    "calendar_boundary": {
      "kind": "pending",
      "note": "No solar-month or transition ownership policy inferred from region."
    },
    "rikta_tithi_exclusion": {
      "verse": "1955 Panchangam Press ed. v.1, quoted in Tagare, Nārada Purāṇa 56.30 n.4; cf. K. V. Sarma p.153 incipit of v.2",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "padavi_purushottama_rikta_raw",
      "matches": [
        3,
        8,
        13
      ],
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
      "source_tier": "secondary_quote_provisional",
      "note": "Raw instant membership only; not a civil-day prohibition, complete nityadoṣa evaluation, or activated regional calendar. Quotation explicitly names Riktā; conventional within-pakṣa ordinals 4,9,14."
    },
    "ashtami_tithi_exclusion": {
      "verse": "1955 Panchangam Press ed. v.1, quoted in Tagare, Nārada Purāṇa 56.30 n.4; cf. K. V. Sarma p.153 incipit of v.2",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "padavi_purushottama_ashtami_raw",
      "matches": [
        7
      ],
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
      "source_tier": "secondary_quote_provisional",
      "note": "Raw instant membership only; not a civil-day prohibition, complete nityadoṣa evaluation, or activated regional calendar. Quotation explicitly names Aṣṭamī; conventional within-pakṣa ordinal 8."
    },
    "vishti_karana_exclusion": {
      "verse": "1955 Panchangam Press ed. v.1, quoted in Tagare, Nārada Purāṇa 56.30 n.4; cf. K. V. Sarma p.153 incipit of v.2",
      "kind": "mask",
      "input": "half_tithi",
      "semantic": "padavi_purushottama_vishti_raw",
      "matches": [
        7,
        14,
        21,
        28,
        35,
        42,
        49,
        56
      ],
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
      "source_tier": "secondary_quote_provisional",
      "note": "Raw instant membership only; not a civil-day prohibition, complete nityadoṣa evaluation, or activated regional calendar. Quotation explicitly names Viṣṭi; conventional cyclic half-tithi mapping, not a numeric sequence in the witness."
    },
    "fixed_karana_exclusion": {
      "verse": "1955 Panchangam Press ed. v.1, quoted in Tagare, Nārada Purāṇa 56.30 n.4; cf. K. V. Sarma p.153 incipit of v.2",
      "kind": "mask",
      "input": "half_tithi",
      "semantic": "padavi_purushottama_fixed_karana_raw",
      "matches": [
        0,
        57,
        58,
        59
      ],
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
      "source_tier": "secondary_quote_provisional",
      "note": "Raw instant membership only; not a civil-day prohibition, complete nityadoṣa evaluation, or activated regional calendar. Quotation explicitly names sthira karaṇa; conventional fixed karaṇa mapping. Śakuni, Catuṣpada, Nāga and Kiṃstughna occupy the final three and opening half-tithi sectors."
    },
    "nityadosha_factor_inventory": {
      "verse": "1955 Panchangam Press ed. v.1, quoted in Tagare, Nārada Purāṇa 56.30 n.4; cf. K. V. Sarma p.153 incipit of v.2",
      "kind": "metadata",
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
      "source_tier": "secondary_quote_provisional",
      "value": [
        "ulka",
        "urvicalana",
        "uparaga",
        "gulika",
        "moon_house_6",
        "moon_house_8",
        "moon_house_12",
        "asad_drishta_arudha_vimukta_rashi",
        "sita_drik",
        "sayahna_sandhya",
        "gandanta",
        "ushna",
        "visha",
        "sthira_karana",
        "rikta",
        "ashtami",
        "vishti",
        "lata",
        "ekargala",
        "vaidhrita",
        "ahi_shiras"
      ],
      "note": "Twenty-one factor labels follow the quoting editor's unpacking of the compound verse. Only four lunar raw predicates are executable; no inferred planetary geometry, omen timing, weights, day ownership, or combination/cancellation rule. Attribution is provisional until the primary edition is inspected."
    },
    "moon_house_nityadosha_core": {
      "verse": "1955 v.1 quoted in Tagare, Nārada Purāṇa 56.30 n.4 (editor's explicit unpacking)",
      "kind": "mask",
      "semantic": "padavi-purushottama_moon_house_nityadosha_core",
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html",
      "source_tier": "secondary_quote_provisional",
      "opt_in": true,
      "input": "house_moon",
      "matches": [
        6,
        8,
        12
      ],
      "source_witness_id": "tagare_1955_quote",
      "note": "Editor explicitly names Moon in sixth/eighth/twelfth; current ascendant whole-sign interpretation expressly selected, not natal sign. Raw criterion only; do not claim primary commentary has been collated. Evidence tier is the secondary 1955-edition quotation and Tagare's explanatory note, not a primary Padavī witness transcription. Whole-sign Lagna counting remains a declared computational reconstruction. Uploaded 1952 commentary p.6 independently corroborates the 6/8/12 reading. The earlier quotation retains its distinct evidence tier; no silent witness merger.",
      "interpretation_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "padavi_1952",
        "printed_pages": [
          6
        ],
        "pdf_pages": [
          18
        ],
        "verse": "Nityadoṣa item 5",
        "reading": "Malayalam commentary explicitly names Moon in 6,8,12 from chosen muhūrta sign. Whole-sign current Lagna reconstruction unchanged.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "visible_eclipse_three_day_core": {
      "verse": "1952 C. K. Vasudeva Sharma annotation, printed p.3, PDF page 15, Uparāga section",
      "kind": "padavi_eclipse_days",
      "semantic": "padavi-purushottama_visible_eclipse_three_day_core",
      "source": "https://artifacts.keraladigitalarchive.org/public/1952-muhurthapadavi/1952-muhurthapadavi.pdf#page=15",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "source_witness_id": "vasudeva_sharma_1952_indexed_commentary",
      "note": "Indexed Malayalam commentary describes three days beginning with the day of a visible eclipse and defines sunrise-to-sunrise day ownership. Explicit supplied four sunrise boundaries and visible eclipse time; day of eclipse includes time before event. Raw single-event subset, no other eclipse rule or exception inferred. Full PDF and screenshot retrieval failed; 1952 edition attribution through Sarma, not manuscript collation. Evidence is an indexed 1952 Malayalam commentary excerpt, not an inspected page image or authenticated full transcription. Caller must attest visible:true for the local eclipse; the adapter does not calculate visibility. Missing event or four-boundary array, non-true visibility, incomplete event stream, or nonzero declared timing uncertainty returns unavailable. Malformed or contradictory event data are rejected. Sunrise-day ownership remains an explicit reconstruction. Uploaded print p.3 inspected. A lunar-eclipse-day daytime qualification following Viṣṭi is now recorded as unresolved scope; raw three-day result does not decide it.",
      "interpretation_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "padavi_1952",
        "printed_pages": [
          3
        ],
        "pdf_pages": [
          15
        ],
        "verse": "Nityadoṣa item 3 Uparāga",
        "reading": "Visible solar/lunar eclipse three-day rule; following Malayalam discussion includes a lunar-eclipse daytime/Viṣṭi qualification. Core is not full prohibition.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gulika_rise_times_1952": {
      "opt_in": true,
      "semantic": "muhurta-padavi-purushottama.gulika_rise_times_1952",
      "kind": "source_time_component",
      "component": "gulika",
      "verse": "1952 commentary Nityadosha item 4",
      "source": "https://artifacts.keraladigitalarchive.org/public/1952-muhurthapadavi/1952-muhurthapadavi.pdf#page=16",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "vasudeva_sharma_1952_indexed_commentary",
      "printed_evidence": {
        "witness": "padavi_1952",
        "verse": "Nityadosha item 4 Gulika",
        "printed_pages": [
          4
        ],
        "pdf_pages": [
          16
        ],
        "reading": "1952 commentary states daytime offsets Sunday-first 26,22,18,14,10,6,2; night uses fifth weekday inclusively (Sunday night 10). Scale by actual day/night duration divided by 30. Avoided sign requires a separate Lagna event calculation; no duration inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Explicitly 1952 commentary, not authentication of the Purushottama root or other Padavi witnesses. Returns two exact instants only; no Gulika adverse time window or rising sign inferred."
    }
  },
  "source_witnesses": {
    "tagare_1955_quote": {
      "status": "secondary_quote_provisional",
      "source": "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html"
    },
    "vasudeva_sharma_1952_indexed_commentary": {
      "status": "partial_indexed_ocr",
      "source": "https://artifacts.keraladigitalarchive.org/public/1952-muhurthapadavi/1952-muhurthapadavi.pdf#page=15",
      "note": "1952 print identified in bibliography; no page image inspection or silent collation with 1955 quote"
    }
  }
})
const manifest=C.manifest("muhurta-padavi-purushottama","padavi","purushottama",profile,["housePolicy","padaviEclipse","padaviGulika","sunrise"],"active")
const adapter={inputs:{house_moon:(c,o)=>require('../muhurta-operators.cjs').relativeHouse(c,o,'moon')},evaluate:({c,o,key,d,meta,out})=>{if(d.kind==='source_time_component'){out.results[key]={...require('./consolidated-source-time.cjs').evaluate(c,o,d),...meta};return true}if(d.kind==='padavi_eclipse_days'){out.results[key]={...require('./padavi-events.cjs').evaluate(c,o),...meta};return true}return false}}
module.exports={profile,manifest,adapter}
