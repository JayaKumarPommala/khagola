'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Raghunātha",
  "edition": "MS_00000322, Asiatic Society of Mumbai, 40 folios",
  "source_tier": "catalog_only",
  "sources": [
    "https://granthsanjeevani.com/jspui/handle/123456789/16456",
    "https://ci.nii.ac.jp/ncid/BB28249119?l=en",
    "https://jainqq.org/booktext/Descriptive_Catalogue_Of_Manuscripts_Vol_03_Part_04/018122",
    "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/",
    "https://www.academia.edu/9326159/A_Comparison_of_Puranic_and_Other_Number_Representation_Systes",
    "https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt",
    "https://archive.org/details/in.ernet.dli.2015.405996",
    "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141"
  ],
  "fields": {
    "activity_rules": {
      "kind": "pending",
      "note": "Amṛtasiddhi partial raw combination recovered from independent OCR witness; comprehensive activity and exception rules pending."
    },
    "calendar_rules": {
      "kind": "pending",
      "note": "Tithi classes and three-part pakṣa grading recovered; remaining calendar rules pending."
    },
    "cancellation_rules": {
      "kind": "pending"
    },
    "nakshatra_rules": {
      "kind": "pending",
      "note": "Amṛtasiddhi star-weekday pairs recovered; full nakshatra chapter pending."
    },
    "yoga_input_classes": {
      "kind": "metadata",
      "verse": "BORI catalogue III.4, entry 926 (MS 873/1887–91), opening of tyājya-prakaraṇa",
      "source": "https://jainqq.org/booktext/Descriptive_Catalogue_Of_Manuscripts_Vol_03_Part_04/018122",
      "value": [
        "tithi",
        "vara",
        "nakshatra",
        "muhurta"
      ],
      "note": "Opening catalogue excerpt names these factors; text OCR and syntax need collation. No weights, combination formula, or exclusion table inferred."
    },
    "word_numeral_value": {
      "verse": "1.17–26, quoted by P. V. Kane, History of Dharmaśāstra V, pp.701–703 n.1107; corroborated by N. Siva Senani (2014), section 4",
      "kind": "mala_word_numeral",
      "source": "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/",
      "source_tier": "secondary_quote_provisional",
      "corroboration": "https://www.academia.edu/9326159/A_Comparison_of_Puranic_and_Other_Number_Representation_Systes",
      "groups": {
        "1": [
          "indu",
          "rūpa"
        ],
        "2": [
          "akṣi",
          "pakṣa",
          "yama"
        ],
        "3": [
          "krama",
          "grāma",
          "rāma",
          "pura",
          "loka",
          "guṇa",
          "agni"
        ],
        "4": [
          "abdhi",
          "śruti",
          "yuga",
          "kṛta"
        ],
        "5": [
          "iṣu",
          "vāyu",
          "bhūta",
          "akṣa"
        ],
        "6": [
          "rasa",
          "aṅga",
          "ṛtu",
          "tarka"
        ],
        "7": [
          "ṛṣi",
          "svara",
          "turaṅga",
          "parvata"
        ],
        "8": [
          "vasu",
          "sarpa",
          "mataṅgaja"
        ],
        "9": [
          "saṃkhyā",
          "nanda",
          "randhra",
          "nidhi",
          "aṅka"
        ],
        "10": [
          "āśā"
        ],
        "11": [
          "maheśvara"
        ],
        "12": [
          "arka"
        ],
        "13": [
          "viśve"
        ],
        "14": [
          "manu",
          "indra",
          "bhuvana"
        ],
        "15": [
          "tithi"
        ],
        "16": [
          "kalā",
          "aṣṭi",
          "rājan"
        ],
        "17": [
          "atyaṣṭi"
        ],
        "18": [
          "dhṛti"
        ],
        "19": [
          "atidhṛti"
        ],
        "20": [
          "kṛti",
          "nakha",
          "aṅguli"
        ],
        "21": [
          "prakṛti",
          "mūrchanā"
        ],
        "22": [
          "jāti",
          "ākṛti"
        ],
        "24": [
          "jina",
          "siddha"
        ],
        "25": [
          "tattva"
        ],
        "27": [
          "bha"
        ],
        "32": [
          "daśana",
          "dvija"
        ],
        "33": [
          "sura"
        ],
        "49": [
          "tāna"
        ]
      },
      "note": "Conservative normalized IAST lemma subset of the directly quoted numerical vocabulary, not Kane's expanded synonym list. Zero synonyms, disputed readings, earth-word variant and ambiguous compounds not assigned. Values 10–49 are whole number labels, not single decimal digits.",
      "research_only": true
    },
    "word_digit_sequence": {
      "verse": "1.17, quoted by Kane, pp.701–703; 1.18–25 numeral list",
      "kind": "mala_digit_sequence",
      "source": "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/",
      "source_tier": "secondary_quote_provisional",
      "note": "Right-to-left positional order for explicitly segmented single-digit terms only; numeric literal 0–9 accepted as caller-declared digits, not attributed as lexical mappings. No automatic segmentation, synonym expansion, or multi-digit packing.",
      "research_only": true
    },
    "word_numeral_textual_uncertainties": {
      "verse": "1.21, 1.26 (secondary quoted readings)",
      "kind": "metadata",
      "source": "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/",
      "source_tier": "secondary_quote_provisional",
      "value": [
        "Kane and Senani transcriptions differ near the zero expression; no word-zero synonym activated",
        "Earth-term reading varies (kṣiti/bhūmi)",
        "Synonym substitution is described, but unverified synonyms must not be accepted automatically",
        "Non-single-digit words require explicit packing semantics before composite decoding"
      ],
      "note": "No claim of full critical collation."
    },
    "tithi_class": {
      "verse": "Tyājyātyājya chapter 2, verse after 2 and before 4 (commentary; OCR numeral damaged)",
      "kind": "category",
      "input": "tithi_class",
      "semantic": "mala_tithi_class",
      "groups": {
        "nanda": [
          0
        ],
        "bhadra": [
          1
        ],
        "jaya": [
          2
        ],
        "rikta": [
          3
        ],
        "purna": [
          4
        ]
      },
      "source": "https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "Five repeated classes explicitly explained; primary OCR witness, print collation pending.",
      "source_witness_id": "dli_2015_405996",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering; line numbers not printed verse numbering",
        "lines": [
          2401,
          2411
        ]
      },
      "reading_note": "Normalized Nandā/Bhadrā/Jayā/Riktā/Pūrṇā; commentary repeats the sequence from Ṣaṣṭhī. Canonical (T−1) mod 5. Independent Mālā rule identity; no Dīpaka borrowing."
    },
    "paksha_tithi_grade": {
      "verse": "Tyājyātyājya chapter 2, verse after 2 and before 4",
      "kind": "category",
      "input": "tithi30",
      "semantic": "mala_paksha_tithi_grade",
      "groups": {
        "adhama": [
          0,
          1,
          2,
          3,
          4,
          25,
          26,
          27,
          28,
          29
        ],
        "madhyama": [
          5,
          6,
          7,
          8,
          9,
          20,
          21,
          22,
          23,
          24
        ],
        "shreshtha": [
          10,
          11,
          12,
          13,
          14,
          15,
          16,
          17,
          18,
          19
        ]
      },
      "source": "https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "Each pakṣa split into three blocks of five. Bright first/middle/last = lower/middle/upper, dark reversed. Commentary clear despite corrupt OCR. Traditional label only.",
      "source_witness_id": "dli_2015_405996",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering; line numbers not printed verse numbering",
        "lines": [
          2403,
          2411
        ]
      },
      "source_vocabulary": [
        "adhama",
        "madhyama",
        "shreshtha"
      ],
      "reading_note": "Normalized from damaged root and gloss. Bright first, middle, final groups of five; dark reversed. Printed reading not authenticated."
    },
    "karana_nature": {
      "verse": "Tyājyātyājya 2.48 root and gloss",
      "kind": "category",
      "input": "half_tithi",
      "semantic": "mala_karana_nature",
      "groups": {
        "preferred": [
          1,
          2,
          3,
          4,
          5,
          6,
          8,
          9,
          10,
          11,
          12,
          13,
          15,
          16,
          17,
          18,
          19,
          20,
          22,
          23,
          24,
          25,
          26,
          27,
          29,
          30,
          31,
          32,
          33,
          34,
          36,
          37,
          38,
          39,
          40,
          41,
          43,
          44,
          45,
          46,
          47,
          48,
          50,
          51,
          52,
          53,
          54,
          55
        ],
        "vishti": [
          7,
          14,
          21,
          28,
          35,
          42,
          49,
          56
        ],
        "fixed_restricted": [
          0,
          58,
          59
        ],
        "shakuni_conditional": [
          57
        ]
      },
      "source": "https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "Bava through first six movable categories preferred; Viṣṭi distinct; Kiṃstughna/Catuṣpada/Nāga restricted; Śakuni conditionally favorable. Conventional half-tithi placement explicit; no automatic exception.",
      "source_witness_id": "dli_2015_405996",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering; line numbers not printed verse numbering",
        "lines": [
          2794,
          2801
        ]
      },
      "reading_note": "Verse 48: six Bava-led movable types preferred, Vishti lowest; three fixed types restricted and Shakuni sometimes favorable. Index assignment uses declared conventional half-tithi cycle, not a numerical sequence in this verse."
    },
    "amritasiddhi_weekday_star": {
      "verse": "Tyājyātyājya chapter 2, Amṛtasiddhi passage immediately before śūnya-rāśi (OCR number 14)",
      "kind": "weekday_star_set",
      "input": "nakshatra",
      "semantic": "mala_amritasiddhi_weekday_star",
      "by_weekday": [
        [
          12
        ],
        [
          4
        ],
        [
          0
        ],
        [
          16
        ],
        [
          7
        ],
        [
          26
        ],
        [
          3
        ]
      ],
      "source": "https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "Commentary explicitly lists Sunday Hasta, Monday Mṛgaśīrṣa, Tuesday Aśvinī, Wednesday Anurādhā, Thursday Puṣya, Friday Revatī, Saturday Rohiṇī. Explicit canonical 27 sectors and enclosing sunrise convention; source does not independently settle weekday boundary. Printed collation pending.",
      "source_witness_id": "dli_2015_405996",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering; line numbers not printed verse numbering",
        "lines": [
          2440,
          2447
        ]
      },
      "pair_evidence": [
        {
          "weekday": 0,
          "index": 12,
          "line": 2446,
          "reading": "Hasta",
          "certainty": "star legible; weekday supplied by Sunday-first context at 2445"
        },
        {
          "weekday": 1,
          "index": 4,
          "line": 2446,
          "reading": "Mrgashirsha",
          "certainty": "damaged gloss; root Mrga corroborates normalization; prioritize collation"
        },
        {
          "weekday": 2,
          "index": 0,
          "line": 2446,
          "reading": "Ashvini",
          "certainty": "star legible; weekday OCR damaged"
        },
        {
          "weekday": 3,
          "index": 16,
          "line": 2446,
          "reading": "Anuradha",
          "certainty": "damaged star spelling; root Mitra corroborates"
        },
        {
          "weekday": 4,
          "index": 7,
          "line": 2446,
          "reading": "Pushya",
          "certainty": "star legible; Guru spelling OCR damaged"
        },
        {
          "weekday": 5,
          "index": 26,
          "line": 2447,
          "reading": "Revati",
          "certainty": "star legible; weekday OCR damaged"
        },
        {
          "weekday": 6,
          "index": 3,
          "line": 2447,
          "reading": "Rohini",
          "certainty": "minor damaged star spelling; normalization"
        }
      ],
      "reading_note": "All seven readings remain provisional, particularly Monday and Wednesday. Root and commentary are not two independently collated witnesses."
    }
  },
  "source_witnesses": {
    "dli_2015_405996": {
      "source": "https://archive.org/details/in.ernet.dli.2015.405996",
      "ocr": "https://archive.org/stream/in.ernet.dli.2015.405996/2015.405996.Muhurt-Mala_djvu.txt",
      "status": "edition_identity_pending",
      "language": "Sanskrit",
      "script": "Devanagari (OCR metadata)",
      "catalogued_date": "1806 (unverified; calendar era not established)",
      "catalogued_scan_pages": 209,
      "editor": "unverified; OCR preface suggests Ramachandra, not an authenticated title-page reading",
      "ocr_terminus": "printed page 214; text cuts off during commentary on closing verse 67",
      "completeness": "OCR incomplete; image completeness unknown",
      "relationship_to_1892": "not established; neither identical edition nor distinct recension proven"
    },
    "nirnayasagara_1892": {
      "status": "identified_print_not_collated",
      "edition": "Nirnaya Sagar Press Bombay, 1814 [1892], Raghunatha with Maheshvara Bhatta's Saundaryabodhini, edited by Bhatta Ramachandra Sharma",
      "sources": [
        "https://ci.nii.ac.jp/ncid/BB28249119?l=en",
        "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141"
      ],
      "holdings": [
        {
          "institution": "Tokyo University of Foreign Studies Library",
          "call_number": "I6/148/651646",
          "pagination": "2, 218 p."
        },
        {
          "institution": "Deccan College Pune",
          "accession": "025268",
          "call_number": "?:864xRag",
          "pagination": "15, 218 p.",
          "format": "PDF catalog record; direct retrieval failed"
        }
      ]
    },
    "mumbai_ms_00000322": {
      "status": "catalogue_only",
      "source": "https://granthsanjeevani.com/jspui/handle/123456789/16456",
      "extent": "40 folios; not identified as DLI print"
    },
    "kane_bhau_daji_excerpt": {
      "status": "secondary_quote_only",
      "source": "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/"
    }
  }
})
const manifest=C.manifest("muhurta-mala","mala","raghunatha-selected-catalog",profile,["malaNumerals"],"active")
const adapter={evaluate:({o,d,meta,out,key,p})=>{if(d.kind==='mala_word_numeral'||d.kind==='mala_digit_sequence'){out.results[key]={...require('../mala-numerals.cjs').evaluate(key,o,p),...meta};return true}return false}}
module.exports={profile,manifest,adapter}
