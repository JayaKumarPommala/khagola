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
    "https://www.wisdomlib.org/hinduism/book/narada-purana-english/d/doc1597830.html"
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
    }
  }
})
const manifest=C.manifest("muhurta-padavi-purushottama","padavi","purushottama",profile,[],"active")
const adapter={}
module.exports={profile,manifest,adapter}
