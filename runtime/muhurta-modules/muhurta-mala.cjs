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
    "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
    "https://archive.org/details/in.ernet.dli.2015.312413",
    "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt"
  ],
  "fields": {
    "activity_rules": {
      "kind": "pending",
      "note": "Amṛtasiddhi partial raw combination recovered from independent OCR witness; comprehensive activity and exception rules pending. Alternate DLI OCR selected 2.4–47, 2.83–84 subsets added. Comprehensive original coverage remains pending."
    },
    "calendar_rules": {
      "kind": "pending",
      "note": "Tithi classes and three-part pakṣa grading recovered; remaining calendar rules pending. Alternate DLI OCR selected 2.4–47, 2.83–84 subsets added. Comprehensive original coverage remains pending."
    },
    "cancellation_rules": {
      "kind": "pending",
      "note": " Alternate DLI OCR selected 2.4–47, 2.83–84 subsets added. Comprehensive original coverage remains pending."
    },
    "nakshatra_rules": {
      "kind": "pending",
      "note": "Amṛtasiddhi star-weekday pairs recovered; full nakshatra chapter pending. Alternate DLI OCR selected 2.4–47, 2.83–84 subsets added. Comprehensive original coverage remains pending."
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
      "reading_note": "Normalized Nandā/Bhadrā/Jayā/Riktā/Pūrṇā; commentary repeats the sequence from Ṣaṣṭhī. Canonical (T−1) mod 5. Independent Mālā rule identity; no Dīpaka borrowing.",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.3",
        "reading": "Five repeated classes; lower, middle, upper bright fortnight and reversed dark fortnight.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "reading_note": "Normalized from damaged root and gloss. Bright first, middle, final groups of five; dark reversed. Printed reading not authenticated.",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.3",
        "reading": "Five repeated classes; lower, middle, upper bright fortnight and reversed dark fortnight.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "reading_note": "Verse 48: six Bava-led movable types preferred, Vishti lowest; three fixed types restricted and Shakuni sometimes favorable. Index assignment uses declared conventional half-tithi cycle, not a numerical sequence in this verse.",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          40
        ],
        "pdf_pages": [
          71
        ],
        "verse": "2.47–48",
        "reading": "Relative solar-star Ravi condition and explicit six movable plus Viṣṭi, fixed restrictions and Śakuni condition.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Commentary explicitly lists Sunday Hasta, Monday Mṛgaśīrṣa, Tuesday Aśvinī, Wednesday Anurādhā, Thursday Puṣya, Friday Revatī, Saturday Rohiṇī. Explicit canonical 27 sectors and enclosing sunrise convention; source does not independently settle weekday boundary. Printed collation pending. The 1892 print p.30 confirms all seven pairs; this earlier DLI record retains its original witness identity.",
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
      "reading_note": "All seven readings remain provisional, particularly Monday and Wednesday. Root and commentary are not two independently collated witnesses.",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          30
        ],
        "pdf_pages": [
          61
        ],
        "verse": "2.14",
        "reading": "Sunday Hasta; Monday Mrga; Tuesday Ashvini; Wednesday Anuradha; Thursday Pushya; Friday Revati; Saturday Rohini.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "paksha_randhra_exclusion": {
      "verse": "2.4 root and gloss",
      "kind": "mask",
      "semantic": "mala_paksha_randhra_exclusion",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "matches": [
        3,
        5,
        7,
        8,
        11,
        13
      ],
      "note": "Fourth, sixth, eighth, ninth, twelfth and fourteenth in either fortnight; ninth is the named odd exception. Raw membership, necessary-activity exception not evaluated.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          1970,
          1976
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.4",
        "reading": "Commentary explicitly lists 4,6,8,9,12,14.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "amrita_nanda_weekday_match": {
      "verse": "2.5 root and gloss",
      "kind": "conjunction_mask",
      "semantic": "mala_amrita_nanda_weekday_match",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "vara": [
          0,
          2
        ],
        "tithi_class": [
          0
        ]
      },
      "note": "Nandā on Sunday or Tuesday. Partial Amṛta-tithi predicate only; other classes have separate evidence and no automatic aggregate.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          1978,
          1985
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.5",
        "reading": "Nanda Sun/Mars; Bhadra Moon/Venus; Jaya Mercury; Rikta Jupiter; Purna Saturn.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "amrita_bhadra_weekday_match": {
      "verse": "2.5 root and gloss",
      "kind": "conjunction_mask",
      "semantic": "mala_amrita_bhadra_weekday_match",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "vara": [
          1,
          5
        ],
        "tithi_class": [
          1
        ]
      },
      "note": "Bhadrā on Monday or Friday. Partial Amṛta-tithi predicate only; remaining three assignments pending printed collation.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          1978,
          1985
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.5",
        "reading": "Nanda Sun/Mars; Bhadra Moon/Venus; Jaya Mercury; Rikta Jupiter; Purna Saturn.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "ghata_tithi": {
      "verse": "2.20 root and gloss",
      "kind": "indexed_predicate",
      "semantic": "mala_ghata_tithi",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "origin": "janma_rashi",
      "input": "tithi_class",
      "domain": 5,
      "table": [
        0,
        4,
        1,
        1,
        2,
        4,
        3,
        0,
        2,
        3,
        2,
        4
      ],
      "note": "Independently read class sequence, Aries-first natal rashi. Final Pūrṇā normalized from damaged OCR using root abbreviation and gloss. Raw classification, no other Ghāta vector inferred. The 1892 print p.32 confirms the class table; the DLI source identity remains separate.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2063,
          2073
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          32
        ],
        "pdf_pages": [
          63
        ],
        "verse": "2.20",
        "reading": "Explicit class sequence corroborates current vector.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "parva_tithi_core_exclusion": {
      "verse": "2.23 root",
      "kind": "mask",
      "semantic": "mala_parva_tithi_core_exclusion",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi30",
      "matches": [
        14,
        22,
        28,
        29
      ],
      "note": "Full Moon, New Moon, dark eighth and dark fourteenth; solar ingress is a separate event condition, not folded into this mask. Raw angular tithi membership.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2099,
          2106
        ]
      }
    },
    "solar_dagdha": {
      "verse": "2.25 root and gloss",
      "kind": "rashi_tithi",
      "semantic": "mala_solar_dagdha",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "index_basis": "zero_based_tithi15_with_meṣa_first_solar_sign",
      "by_sign": [
        [
          5
        ],
        [
          3
        ],
        [
          7
        ],
        [
          5
        ],
        [
          9
        ],
        [
          7
        ],
        [
          11
        ],
        [
          9
        ],
        [
          1
        ],
        [
          11
        ],
        [
          3
        ],
        [
          1
        ]
      ],
      "note": "Six pairs from root and explicit commentary; same independently attested table as Dīpaka. Both pakṣas. Damaged OCR names normalized; no automatic cancellation.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2125,
          2134
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          34
        ],
        "pdf_pages": [
          65
        ],
        "verse": "2.25",
        "reading": "Explicit six even-tithi sign-pair list corroborates current vector.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "tripushkara_match": {
      "verse": "2.26 root and gloss",
      "kind": "conjunction_mask",
      "semantic": "mala_tripushkara_match",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "vara": [
          0,
          2,
          6
        ],
        "tithi_class": [
          1
        ],
        "nakshatra": [
          2,
          6,
          11,
          15,
          20,
          24
        ]
      },
      "note": "Sunday/Tuesday/Saturday, Bhadrā, six named stars; normalized from deity names. Raw combination only, no threefold outcome claim.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2136,
          2145
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          34,
          35
        ],
        "pdf_pages": [
          65,
          66
        ],
        "verse": "2.26–27",
        "reading": "Bhadrā on Sun/Mars/Saturn weekdays; respective six or three stars. Traditional threefold/twofold repetition of what occurs, not a physical forecast.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "dvipushkara_match": {
      "verse": "2.27 root and gloss",
      "kind": "conjunction_mask",
      "semantic": "mala_dvipushkara_match",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "vara": [
          0,
          2,
          6
        ],
        "tithi_class": [
          1
        ],
        "nakshatra": [
          4,
          13,
          22
        ]
      },
      "note": "Same weekdays and tithi class; Mṛgaśīrṣa, Citrā, Dhaniṣṭhā. Raw combination only, no twofold outcome claim.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2147,
          2155
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          34,
          35
        ],
        "pdf_pages": [
          65,
          66
        ],
        "verse": "2.26–27",
        "reading": "Bhadrā on Sun/Mars/Saturn weekdays; respective six or three stars. Traditional threefold/twofold repetition of what occurs, not a physical forecast.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "anandadi_ordinal": {
      "verse": "2.28–31; origin calculation in 2.31 gloss",
      "kind": "weekday_relative_ordinal",
      "semantic": "mala_anandadi_ordinal",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "cycle": 28,
      "origins": [
        0,
        4,
        8,
        12,
        16,
        20,
        24
      ],
      "note": "Inclusive 28-star count from Aśvinī, Mṛgaśīrṣa, Āśleṣā, Hasta, Anurādhā, Uttarāṣāḍhā, Śatabhiṣaj for Sunday-first weekdays. Explicit discrete 28-star order including Abhijit. Ordinal only; damaged label sequence not activated.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2157,
          2184
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          35
        ],
        "pdf_pages": [
          66
        ],
        "verse": "2.31",
        "reading": "Seven inclusive weekday starts, Abhijit counted. The ordinal only is implemented.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "yoga_initial_window": {
      "verse": "2.38 root and gloss",
      "kind": "named_yoga_window",
      "semantic": "mala_yoga_initial_window",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "initial_ghati": [
        3,
        0,
        0,
        0,
        0,
        6,
        0,
        0,
        5,
        6,
        0,
        0,
        9,
        0,
        3,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "half_indices": [
        18
      ],
      "note": "Viṣkambha/Vajra 3, Gaṇḍa/Atigaṇḍa 6, Śūla 5, Vyāghāta 9, first half Parigha. Fixed normalized 60-nāḍī day and ordinary 27 sum are explicit reconstructed input convention. Not a physical pāta rule.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2199,
          2208
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          37
        ],
        "pdf_pages": [
          68
        ],
        "verse": "2.38",
        "reading": "Viṣkambha/Vajra 3, Gaṇḍa/Atigaṇḍa 6, Śūla 5, Vyāghāta 9; half Parigha.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "ravi_yoga_raw_match": {
      "verse": "2.47 root and gloss",
      "kind": "relative_cycle_mask",
      "semantic": "mala_ravi_yoga_raw_match",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "origin": "sun_nakshatra",
      "input": "sun_moon_relative",
      "cycle": 27,
      "matches": [
        3,
        5,
        8,
        9,
        12,
        19
      ],
      "note": "Inclusive 4th, 6th, 9th, 10th, 13th, 20th lunar star from solar star. Independent waiver criterion only; no unconditional cancellation.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2304,
          2312
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          40
        ],
        "pdf_pages": [
          71
        ],
        "verse": "2.47–48",
        "reading": "Relative solar-star Ravi condition and explicit six movable plus Viṣṭi, fixed restrictions and Śakuni condition.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "sarvartha_siddhi_weekday_star": {
      "verse": "2.83–84 root and gloss",
      "kind": "weekday_star_set",
      "semantic": "mala_sarvartha_siddhi_weekday_star",
      "source": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "by_weekday": [
        [
          0,
          7,
          11,
          12,
          18,
          20,
          25
        ],
        [
          3,
          4,
          7,
          16,
          21
        ],
        [
          0,
          2,
          8,
          25
        ],
        [
          2,
          3,
          4,
          12,
          16
        ],
        [
          0,
          6,
          7,
          16,
          26
        ],
        [
          0,
          6,
          16,
          21,
          26
        ],
        [
          3,
          14,
          21
        ]
      ],
      "note": "Read from gloss. Monday's compressed Puṣya/Rohiṇī/Mṛgaśīrṣa/Anurādhā/Śravaṇa sequence is OCR-damaged; see source note; do not assume a complete negative for uncollated entries.",
      "source_witness_id": "dli_2015_312413",
      "ocr_locator": {
        "format": "Archive.org web full-text rendering",
        "lines": [
          2697,
          2711
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          53
        ],
        "pdf_pages": [
          84
        ],
        "verse": "2.83–84",
        "reading": "Commentary explicitly lists all seven weekday groups, including Monday Mṛga. Current table matches reading.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "amrita_jaya_weekday_match": {
      "verse": "2.5",
      "kind": "conjunction_mask",
      "semantic": "mala_amrita_jaya_weekday_match",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "factors": {
        "vara": [
          3
        ],
        "tithi_class": [
          2
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.5",
        "reading": "Nanda Sun/Mars; Bhadra Moon/Venus; Jaya Mercury; Rikta Jupiter; Purna Saturn.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Explicit printed root and commentary; enclosing sunrise convention declared; no automatic override."
    },
    "amrita_rikta_weekday_match": {
      "verse": "2.5",
      "kind": "conjunction_mask",
      "semantic": "mala_amrita_rikta_weekday_match",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "factors": {
        "vara": [
          4
        ],
        "tithi_class": [
          3
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.5",
        "reading": "Nanda Sun/Mars; Bhadra Moon/Venus; Jaya Mercury; Rikta Jupiter; Purna Saturn.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Explicit printed root and commentary; enclosing sunrise convention declared; no automatic override."
    },
    "amrita_purna_weekday_match": {
      "verse": "2.5",
      "kind": "conjunction_mask",
      "semantic": "mala_amrita_purna_weekday_match",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "factors": {
        "vara": [
          6
        ],
        "tithi_class": [
          4
        ]
      },
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          58
        ],
        "verse": "2.5",
        "reading": "Nanda Sun/Mars; Bhadra Moon/Venus; Jaya Mercury; Rikta Jupiter; Purna Saturn.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Explicit printed root and commentary; enclosing sunrise convention declared; no automatic override."
    },
    "krakacha_tithi_match": {
      "verse": "2.6 root and gloss",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "semantic": "mala_krakacha_tithi_match",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "by_weekday": [
        [
          11
        ],
        [
          10
        ],
        [
          9
        ],
        [
          8
        ],
        [
          7
        ],
        [
          6
        ],
        [
          5
        ]
      ],
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          27,
          28
        ],
        "pdf_pages": [
          58,
          59
        ],
        "verse": "2.6",
        "reading": "Weekday and tithi ordinal sum 13; Saturday 6, Friday 7, Thursday 8, Wednesday 9, Tuesday 10, Monday 11, Sunday 12.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Both pakṣas under explicit within-fortnight tithi convention; raw predicate, region and precedence in optional judgment."
    },
    "graha_nature": {
      "verse": "1.77–78",
      "kind": "mala_bala_component",
      "component": "nature",
      "semantic": "mala_graha_nature",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          20
        ],
        "pdf_pages": [
          51
        ],
        "verse": "1.77–78",
        "reading": "Jupiter/Venus saumya; Sun/Mars/Saturn papa; Moon varies with paksha; Mercury becomes papa through association.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "fixed_nature": {
        "sun": "papa",
        "mars": "papa",
        "saturn": "papa",
        "jupiter": "saumya",
        "venus": "saumya"
      },
      "moon_paksha": [
        "saumya",
        "papa"
      ],
      "mercury_association": {
        "with_malefic": "papa",
        "without_malefic": "saumya"
      },
      "note": "Seven classical bodies only; Mercury association requires explicit evidence. Nature is not a numerical strength or Mālā 2.44's unspecified lunar Bala."
    },
    "graha_dignity": {
      "verse": "1.93–94",
      "kind": "mala_bala_component",
      "component": "dignity",
      "semantic": "mala_graha_dignity",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          24,
          25
        ],
        "pdf_pages": [
          55,
          56
        ],
        "verse": "1.93–94",
        "reading": "Seven exaltation signs in Sun-first order and peak degree number words; opposite seventh is debilitation, with gradation.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "exaltation": {
        "sun": [
          0,
          10
        ],
        "moon": [
          1,
          3
        ],
        "mars": [
          9,
          28
        ],
        "mercury": [
          5,
          15
        ],
        "jupiter": [
          3,
          5
        ],
        "venus": [
          11,
          27
        ],
        "saturn": [
          6,
          20
        ]
      },
      "note": "Explicit sign dignity and peak/nadir. Text describes gradation; no numerical curve or 60-point uccha-bala inferred."
    },
    "graha_aspect_fraction": {
      "verse": "1.95–96",
      "kind": "mala_bala_component",
      "component": "aspect",
      "semantic": "mala_graha_aspect_fraction",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          25
        ],
        "pdf_pages": [
          56
        ],
        "verse": "1.95–96",
        "reading": "Third/tenth quarter, fifth/ninth half, fourth/eighth three quarters, seventh full; Saturn/Jupiter/Mars special full aspects.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "fractions": {
        "3": "1/4",
        "4": "3/4",
        "5": "1/2",
        "7": "1",
        "8": "3/4",
        "9": "1/2",
        "10": "1/4"
      },
      "full_special": {
        "saturn": [
          3,
          10
        ],
        "jupiter": [
          5,
          9
        ],
        "mars": [
          4,
          8
        ]
      },
      "note": "Explicit sign-relative projection; fractions are aspects, not a computed Dṛk Bala aggregate."
    },
    "lunar_age_core": {
      "verse": "2.88",
      "kind": "mala_bala_component",
      "component": "lunar_age",
      "semantic": "mala_lunar_age_core",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          54
        ],
        "pdf_pages": [
          85
        ],
        "verse": "2.88",
        "reading": "Old for three days preceding asta; young for one day following udaya; some authorities consider young Moon favorable.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "young_days": 1,
      "old_days": 3,
      "note": "Caller supplies complete visibility cycle and exact event bounds under an explicit elapsed-day reconstruction. No daily horizon event substitution. No inference of strong Moon outside these windows."
    },
    "daylight_prahara_state": {
      "verse": "2.43–44 commentary",
      "kind": "mala_bala_component",
      "semantic": "mala_daylight_prahara_state",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          38,
          39
        ],
        "pdf_pages": [
          69,
          70
        ],
        "verse": "2.43–44 commentary",
        "reading": "2.43 madhyāhnāt parataḥ; 2.44 dinādyapraharaṃ vinā, not first muhūrta.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "component": "daylight_state",
      "note": "Four equal physical daylight quarters explicitly reconstructed; strict after midday; no nighttime conclusion."
    },
    "undertaking_scope_244": {
      "verse": "2.44 commentary",
      "kind": "mala_bala_component",
      "semantic": "mala_undertaking_scope_244",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          38,
          39
        ],
        "pdf_pages": [
          69,
          70
        ],
        "verse": "2.44 commentary",
        "reading": "Some authorities except prayāṇa/yātrā and samara/yuddha from the stated non-censure.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "component": "undertaking_scope",
      "note": "Caller-attested activity classification; no automatic mapping of unregistered activities to other."
    },
    "necessary_tuesday_raw": {
      "verse": "2.43 root and commentary",
      "kind": "mala_bala_component",
      "semantic": "mala_necessary_tuesday_raw",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          38,
          39
        ],
        "pdf_pages": [
          69,
          70
        ],
        "verse": "2.43 root and commentary",
        "reading": "Bhūmija is explicitly glossed Maṅgalavāra.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "Tuesday raw predicate under existing enclosing sunrise convention, not a universal restriction or waiver. Explicit undertaking ID required; necessity remains independently attested.",
      "component": "necessary_tuesday"
    },
    "cintamani_141_cited_moon_condition": {
      "verse": "2.44 commentary citing Cintamani 1.41",
      "kind": "mala_bala_component",
      "component": "cintamani_cited_moon",
      "semantic": "mala_244_cintamani_141_cited_moon_condition",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          39
        ],
        "pdf_pages": [
          70
        ],
        "verse": "2.44 Saundaryabodhinī commentary",
        "reading": "The gloss names the strong Moon and favorable performer Gocara and cites Cintamani on relief from adverse yoga when Moon is favorable.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "reference_evidence": {
        "witness": "cintamani_piyushadhara_digital_002342",
        "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
        "verses": [
          "1.41",
          "4.1–5",
          "4.7"
        ],
        "printed_pages": [
          141,
          143,
          144,
          150
        ],
        "archive_page_indices": [
          157,
          159,
          160,
          166
        ],
        "source_tier": "digital_transcription_provisional",
        "qualification": "Digital commentary explicitly directs the reader from 1.41 to Gocara; only selected current-sign, Vedha and v.7 conventions implemented. Not printed collation or complete Bala."
      },
      "opt_in": true,
      "note": "Explicit citation-only read-only dependency on Cintamani Gocara selected interpretation. Does not supply Mālā's complete strong-Moon or whole performer-Gocara fact; no automatic waiver or generic pipeline."
    },
    "mala_moon_gochara_522": {
      "verse": "5.12,16–18,22; 1.77–78,95–96; 7.8–10",
      "kind": "mala_bala_component",
      "component": "native_lunar_gochara",
      "semantic": "mala_522_native_current_sign_lunar_gochara",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "printed_pages": [
          20,
          25,
          100,
          101,
          102,
          103,
          137,
          138
        ],
        "pdf_pages": [
          51,
          56,
          131,
          132,
          133,
          134,
          168,
          169
        ],
        "verse": "1.77–78,95–96; 5.12,16–18,22; 7.8–10",
        "reading": "5.22 commentary expressly directs Adhimitra definition to marriage chapter; 7.10 supplies temporal and compound relationships. 5.16 gives bright rows 2→5, 9→8, 5→4. Current-sign, D1-to-lord direction, aspect threshold and same-sign contact are selected reconstructions.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "ordinary": {
        "1": 5,
        "3": 9,
        "6": 12,
        "7": 2,
        "10": 4,
        "11": 8
      },
      "bright": {
        "2": 5,
        "5": 4,
        "9": 8
      },
      "fixed_papa": [
        "sun",
        "mars",
        "saturn",
        "rahu",
        "ketu"
      ],
      "grahas": [
        "sun",
        "moon",
        "mars",
        "mercury",
        "jupiter",
        "venus",
        "saturn"
      ],
      "lords": [
        "mars",
        "venus",
        "mercury",
        "moon",
        "sun",
        "mercury",
        "venus",
        "mars",
        "jupiter",
        "saturn",
        "saturn",
        "jupiter"
      ],
      "temporary_friends": [
        2,
        3,
        4,
        10,
        11,
        12
      ],
      "compound": {
        "friend": [
          "neutral",
          "great_friend"
        ],
        "neutral": [
          "enemy",
          "friend"
        ],
        "enemy": [
          "great_enemy",
          "neutral"
        ]
      },
      "aspect_fractions": {
        "3": "1/4",
        "4": "3/4",
        "5": "1/2",
        "7": "1",
        "8": "3/4",
        "9": "1/2",
        "10": "1/4"
      },
      "jupiter_full": [
        5,
        9
      ],
      "note": "Independent Mālā current-sign lunar favorability, not the existing Cintamani cited condition; no automatic use as complete strength, performer Gocara or relief.",
      "natural_table": [
        [
          "own",
          "friend",
          "friend",
          "neutral",
          "friend",
          "enemy",
          "enemy"
        ],
        [
          "friend",
          "own",
          "neutral",
          "friend",
          "neutral",
          "neutral",
          "neutral"
        ],
        [
          "friend",
          "friend",
          "own",
          "enemy",
          "friend",
          "neutral",
          "neutral"
        ],
        [
          "friend",
          "enemy",
          "neutral",
          "own",
          "neutral",
          "friend",
          "neutral"
        ],
        [
          "friend",
          "friend",
          "friend",
          "enemy",
          "own",
          "enemy",
          "neutral"
        ],
        [
          "enemy",
          "enemy",
          "neutral",
          "friend",
          "neutral",
          "own",
          "friend"
        ],
        [
          "enemy",
          "enemy",
          "enemy",
          "friend",
          "neutral",
          "friend",
          "own"
        ]
      ]
    },
    "samvarta_weekday_tithi": {
      "opt_in": true,
      "semantic": "muhurta-mala.samvarta_weekday_tithi",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "by_weekday": [
        [
          6
        ],
        [],
        [],
        [
          0
        ],
        [],
        [],
        []
      ],
      "verse": "2.6 commentary",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.6 commentary",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          59
        ],
        "reading": "Wednesday Pratipada and Sunday Saptami called Samvarta.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; within-paksa tithi ordinal in either fortnight. Raw source predicate, not automatic cancellation."
    },
    "dagdha_weekday_tithi": {
      "opt_in": true,
      "semantic": "muhurta-mala.dagdha_weekday_tithi",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "by_weekday": [
        [
          11
        ],
        [
          10
        ],
        [
          4
        ],
        [
          2
        ],
        [
          5
        ],
        [
          7
        ],
        [
          8
        ]
      ],
      "verse": "2.7",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.7",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          59
        ],
        "reading": "Dagdha: 12,11,5,3,6,8,9.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; within-paksa tithi ordinal in either fortnight. Raw source predicate, not automatic cancellation."
    },
    "visha_weekday_tithi": {
      "opt_in": true,
      "semantic": "muhurta-mala.visha_weekday_tithi",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "by_weekday": [
        [
          3
        ],
        [
          5
        ],
        [
          6
        ],
        [
          1
        ],
        [
          7
        ],
        [
          8
        ],
        [
          6
        ]
      ],
      "verse": "2.7",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.7",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          59
        ],
        "reading": "Visha: 4,6,7,2,8,9,7.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; within-paksa tithi ordinal in either fortnight. Raw source predicate, not automatic cancellation."
    },
    "vahnijihva_weekday_tithi": {
      "opt_in": true,
      "semantic": "muhurta-mala.vahnijihva_weekday_tithi",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "by_weekday": [
        [
          11
        ],
        [
          5
        ],
        [
          6
        ],
        [
          7
        ],
        [
          8
        ],
        [
          9
        ],
        [
          10
        ]
      ],
      "verse": "2.7",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.7",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          59
        ],
        "reading": "Vahnijihva: 12,6,7,8,9,10,11.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; within-paksa tithi ordinal in either fortnight. Raw source predicate, not automatic cancellation."
    },
    "dagdha_weekday_star": {
      "opt_in": true,
      "semantic": "muhurta-mala.dagdha_weekday_star",
      "kind": "weekday_star_set",
      "input": "nakshatra",
      "by_weekday": [
        [
          1
        ],
        [
          13
        ],
        [
          20
        ],
        [
          22
        ],
        [
          11
        ],
        [
          17
        ],
        [
          26
        ]
      ],
      "verse": "2.8",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.8",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          59
        ],
        "reading": "Bharani, Citra, Uttarashada, Dhanishtha, Uttaraphalguni, Jyeshtha, Revati.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; canonical 27-star projection. Raw source predicate, not automatic cancellation."
    },
    "janma_weekday_tithi": {
      "opt_in": true,
      "semantic": "muhurta-mala.janma_weekday_tithi",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "by_weekday": [
        [
          6
        ],
        [
          13
        ],
        [
          9
        ],
        [
          11
        ],
        [
          10
        ],
        [
          8
        ],
        [
          7
        ]
      ],
      "verse": "2.9",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.9",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          59
        ],
        "reading": "Named janmatithi sequence by weekday, not a natal input.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; within-paksa tithi ordinal in either fortnight. Raw source predicate, not automatic cancellation."
    },
    "mrtyu_weekday_star": {
      "opt_in": true,
      "semantic": "muhurta-mala.mrtyu_weekday_star",
      "kind": "weekday_star_set",
      "input": "nakshatra",
      "by_weekday": [
        [
          16
        ],
        [
          20
        ],
        [
          23
        ],
        [
          0
        ],
        [
          4
        ],
        [
          8
        ],
        [
          12
        ]
      ],
      "verse": "2.10",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.10",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Maitra Anuradha, Vaisva Uttarashada, Satabhishaj, Asvini, Candra Mrgasirsa, Sarpa Aslesa, Hasta.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; canonical 27-star projection. Raw source predicate, not automatic cancellation."
    },
    "yamaghanta_weekday_star": {
      "opt_in": true,
      "semantic": "muhurta-mala.yamaghanta_weekday_star",
      "kind": "weekday_star_set",
      "input": "nakshatra",
      "by_weekday": [
        [
          9
        ],
        [
          15
        ],
        [
          5
        ],
        [
          18
        ],
        [
          2
        ],
        [
          3
        ],
        [
          12
        ]
      ],
      "verse": "2.11",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.11",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Magha, Visakha, Ardra, Mula, Krttika, Rohini, Hasta.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; canonical 27-star projection. Raw source predicate, not automatic cancellation."
    },
    "siddha_weekday_tithi": {
      "opt_in": true,
      "semantic": "muhurta-mala.siddha_weekday_tithi",
      "kind": "weekday_tithi_set",
      "input": "tithi15",
      "by_weekday": [
        [],
        [],
        [
          2,
          7,
          12
        ],
        [
          1,
          6,
          11
        ],
        [
          4,
          9,
          14
        ],
        [
          0,
          5,
          10
        ],
        [
          3,
          8,
          13
        ]
      ],
      "verse": "2.13",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "printed_passage_checked",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.13",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Nanda Friday, Bhadra Wednesday, Jaya Tuesday, Rikta Saturday, Purna Thursday.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected enclosing sunrise weekday; within-paksa tithi ordinal in either fortnight. Raw source predicate, not automatic cancellation."
    },
    "yamaghanta_day_core": {
      "opt_in": true,
      "semantic": "muhurta-mala.yamaghanta_day_core",
      "kind": "source_time_component",
      "component": "slot",
      "part": "day",
      "slots": [
        10,
        8,
        6,
        4,
        2,
        14,
        12
      ],
      "divisions": 15,
      "verse": "2.11",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.11",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Printed weekday day-slot ordinals 10,8,6,4,2,14,12; daytime scope selected.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected exact physical cycle and proportional partition; no broader exception or complete temporal restriction claim."
    },
    "kulika_day_core": {
      "opt_in": true,
      "semantic": "muhurta-mala.kulika_day_core",
      "kind": "source_time_component",
      "component": "slot",
      "part": "day",
      "slots": [
        14,
        12,
        10,
        8,
        6,
        4,
        2
      ],
      "divisions": 15,
      "verse": "2.12",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.12",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Explicit day Kulika ordinals; additional Saturday final slot retained unresolved.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected exact physical cycle and proportional partition; no broader exception or complete temporal restriction claim."
    },
    "kulika_night_core": {
      "opt_in": true,
      "semantic": "muhurta-mala.kulika_night_core",
      "kind": "source_time_component",
      "component": "slot",
      "part": "night",
      "slots": [
        13,
        11,
        9,
        7,
        5,
        3,
        1
      ],
      "divisions": 15,
      "verse": "2.12",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.12",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Explicit night Kulika ordinals; additional Saturday final slot retained unresolved.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected exact physical cycle and proportional partition; no broader exception or complete temporal restriction claim."
    },
    "ardhayama_day_core": {
      "opt_in": true,
      "semantic": "muhurta-mala.ardhayama_day_core",
      "kind": "source_time_component",
      "component": "slot",
      "part": "day",
      "slots": [
        4,
        7,
        2,
        5,
        8,
        3,
        6
      ],
      "divisions": 8,
      "verse": "2.13",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "mala_deccan_025268",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.13",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          60
        ],
        "reading": "Explicit half-prahara ordinals; equal eighths of physical day selected.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected exact physical cycle and proportional partition; no broader exception or complete temporal restriction claim."
    },
    "ghata_candra": {
      "opt_in": true,
      "semantic": "muhurta-mala.ghata_candra",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "lunar_rashi",
      "domain": 12,
      "table": [
        0,
        5,
        10,
        4,
        9,
        2,
        8,
        1,
        11,
        4,
        8,
        10
      ],
      "verse": "2.19",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.19",
        "printed_pages": [
          32
        ],
        "pdf_pages": [
          63
        ],
        "reading": "Mesha Kanya Kumbha Simha Makara Mithuna Dhanu Vrshabha Mina Simha Dhanu Kumbha, Aries-first. Commentary explicit for all twelve.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Independent Mala witness; Ghata raw classification, canonical 27 stars or enclosing sunrise as applicable. 2.21 identifies travel etc.; not universal prohibition."
    },
    "ghata_vara": {
      "opt_in": true,
      "semantic": "muhurta-mala.ghata_vara",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "vara",
      "domain": 7,
      "table": [
        0,
        6,
        1,
        3,
        6,
        6,
        4,
        5,
        5,
        2,
        4,
        5
      ],
      "verse": "2.20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.20",
        "printed_pages": [
          32
        ],
        "pdf_pages": [
          63
        ],
        "reading": "Ravi Shani Chandra Budha Shani Shani Guru Shukra Shukra Mangala Guru Shukra, consecutive Venus readings retained.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Independent Mala witness; Ghata raw classification, canonical 27 stars or enclosing sunrise as applicable. 2.21 identifies travel etc.; not universal prohibition."
    },
    "ghata_nakshatra": {
      "opt_in": true,
      "semantic": "muhurta-mala.ghata_nakshatra",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "nakshatra",
      "domain": 27,
      "table": [
        9,
        12,
        14,
        16,
        18,
        21,
        23,
        26,
        1,
        3,
        5,
        8
      ],
      "verse": "2.21",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.21",
        "printed_pages": [
          32
        ],
        "pdf_pages": [
          63
        ],
        "reading": "Magha Hasta Svati Mitra=Anuradha Asapa=Mula Achyuta=Shravana Shata=Shatataraka (Shatabhishaj) Antya=Revati Bharani Brahma=Rohini Raudra=Ardra Ashlesha. Shata is explicit Satataraka, not Purvashada.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Independent Mala witness; Ghata raw classification, canonical 27 stars or enclosing sunrise as applicable. 2.21 identifies travel etc.; not universal prohibition."
    },
    "shunya_month_rashi": {
      "opt_in": true,
      "semantic": "muhurta-mala.shunya_month_rashi",
      "kind": "category",
      "input": "lunar_month_name",
      "groups": {
        "kumbha": [
          0
        ],
        "mina": [
          1
        ],
        "vrshabha": [
          2
        ],
        "mithuna": [
          3
        ],
        "mesha": [
          4
        ],
        "kanya": [
          5
        ],
        "vrshchika": [
          6
        ],
        "tula": [
          7
        ],
        "dhanu": [
          8
        ],
        "karka": [
          9
        ],
        "makara": [
          10
        ],
        "simha": [
          11
        ]
      },
      "verse": "2.14",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.14",
        "printed_pages": [
          30
        ],
        "pdf_pages": [
          61
        ],
        "reading": "Chaitra-first vacant sign ordinals 11,12,2,3,1,6,8,7,9,4,10,5.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Category of sign designated shunya by lunar month only. Does not decide which current/natal referent to test. Explicit caller lunar-month basis."
    },
    "shunya_month_tithi_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shunya_month_tithi_exclusion",
      "kind": "indexed_set_predicate",
      "origin": "lunar_month_name",
      "input": "tithi30",
      "domain": 30,
      "table": [
        [
          7,
          22,
          8,
          23
        ],
        [
          11,
          26
        ],
        [
          12,
          28
        ],
        [
          6,
          20
        ],
        [
          1,
          16,
          2,
          17
        ],
        [
          0,
          15,
          1,
          16
        ],
        [
          9,
          24,
          10,
          25
        ],
        [
          13,
          19
        ],
        [
          6,
          21,
          7,
          22
        ],
        [
          3,
          18,
          4,
          19
        ],
        [
          5,
          19
        ],
        [
          2,
          18
        ]
      ],
      "verse": "2.15–16",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.15–16",
        "printed_pages": [
          30,
          31
        ],
        "pdf_pages": [
          61,
          62
        ],
        "reading": "Both fortnights: Chaitra 8/9, Vaishakha 12, Shravana 2/3, Bhadra 1/2, Ashvina 10/11, Margashirsha 7/8, Pausha 4/5. Bright/dark: Jyeshtha 13/14, Ashadha 7/6, Kartika 14/5, Magha 6/5, Phalguna 3/4.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Paksha-dependent monthly table; month name and amanta/purnimanta basis must be explicitly supplied, text not used to choose calendar ownership."
    },
    "shunya_month_nakshatra_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shunya_month_nakshatra_exclusion",
      "kind": "indexed_set_predicate",
      "origin": "lunar_month_name",
      "input": "nakshatra",
      "domain": 27,
      "table": [
        [
          3,
          0
        ],
        [
          14,
          13
        ],
        [
          20,
          7
        ],
        [
          10,
          22
        ],
        [
          21,
          20
        ],
        [
          23,
          26
        ],
        [
          24
        ],
        [
          2,
          9
        ],
        [
          13,
          15
        ],
        [
          12,
          5,
          0
        ],
        [
          18,
          21
        ],
        [
          17,
          1
        ]
      ],
      "verse": "2.17",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.17",
        "printed_pages": [
          31
        ],
        "pdf_pages": [
          62
        ],
        "reading": "Gloss Chaitra Rohini/Ashvini; Vaishakha Svati/Citra; Jyeshtha Uttarashada/Pushya; Ashadha Purvaphalguni/Dhanishtha; Shravana Shravana/Uttarashada; Bhadra Shatatara/Revati; Ashvina Purvabhadrapada; Kartika Krittika/Magha; Marga Citra/Vishakha; Pausha Hasta/Ardra/Ashvini; Magha Mula/Shravana; Phalguna Jyeshtha/Bharani.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Retains single Ashvina star and three Pausha stars, no forced 2-star symmetry. Canonical 27-star projection."
    },
    "shunya_tithi_lagna_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shunya_tithi_lagna_exclusion",
      "kind": "indexed_set_predicate",
      "origin": "tithi15",
      "input": "lagna_sign",
      "domain": 12,
      "table": [
        [
          6,
          9
        ],
        [],
        [
          9,
          4
        ],
        [],
        [
          2,
          5
        ],
        [],
        [
          8,
          3
        ],
        [],
        [
          4,
          3
        ],
        [],
        [
          8,
          11
        ],
        [],
        [
          1,
          11
        ],
        [],
        []
      ],
      "verse": "2.24",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.24",
        "printed_pages": [
          33,
          34
        ],
        "pdf_pages": [
          64,
          65
        ],
        "reading": "From Pratipada in each fortnight, odd ordinals 1/3/5/7/9/11/13 give Tula/Makara, Makara/Simha, Mithuna/Kanya, Dhanu/Karka, Simha/Karka, Dhanu/Mina, Vrshabha/Mina.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Only listed odd tithis through 13; terminal 15 and unlisted tithis have no listed pair, not proof of complete suitability."
    },
    "activity_weekday_star_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.activity_weekday_star_exclusion",
      "kind": "activity_weekday_star_set",
      "input": "nakshatra",
      "by_activity": {
        "travel": {
          "weekday": 6,
          "star": 3
        },
        "marriage": {
          "weekday": 4,
          "star": 7
        },
        "house_entry": {
          "weekday": 2,
          "star": 0
        }
      },
      "verse": "2.18",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.18",
        "printed_pages": [
          31
        ],
        "pdf_pages": [
          62
        ],
        "reading": "Saturday Rohini for journey; Thursday Pushya for marriage; Tuesday Ashvini for house entry.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Explicit activity ids, weekday-star conjunction. Unlisted undertaking has no listed combination under this field; no other activity aliases inferred."
    },
    "halahala_weekday_tithi_star": {
      "opt_in": true,
      "semantic": "muhurta-mala.halahala_weekday_tithi_star",
      "verse": "2.35–36",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.35–36",
        "printed_pages": [
          36
        ],
        "pdf_pages": [
          67
        ],
        "reading": "Sunday Hasta Panchami, Monday Mrgashirsa Shashthi, Tuesday Ashvini Saptami, Wednesday Anuradha Ashtami, Thursday Pushya Navami, Friday Revati Dashami, Saturday Rohini Ekadashi. Halahala despite ordinary Amrtasiddhi.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "weekday_tithi_star_set",
      "input": "tithi15",
      "by_weekday": [
        [
          4,
          12
        ],
        [
          5,
          4
        ],
        [
          6,
          0
        ],
        [
          7,
          16
        ],
        [
          8,
          7
        ],
        [
          9,
          26
        ],
        [
          10,
          3
        ]
      ],
      "note": "Within-paksa ordinals; each row requires weekday AND tithi AND star, not generic cancellation."
    },
    "tithi_star_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.tithi_star_exclusion",
      "verse": "2.37",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.37",
        "printed_pages": [
          36,
          37
        ],
        "pdf_pages": [
          67,
          68
        ],
        "reading": "Pratipad Uttarashada; Dvitiya Anuradha; Tritiya Uttaraphalguni; Panchami Magha; Shashthi Rohini; Saptami Hasta; Ashtami Purvabhadrapada; Navami Krttika; Ekadashi Rohini; Dvadashi Ashlesha; Trayodashi Citra. Gloss skips fourth/tenth; later unspecified tithis have no listed pair.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "indexed_set_predicate",
      "origin": "tithi15",
      "input": "nakshatra",
      "domain": 27,
      "table": [
        [
          20
        ],
        [
          16
        ],
        [
          11
        ],
        [],
        [
          9
        ],
        [
          3
        ],
        [
          12
        ],
        [
          24
        ],
        [
          2
        ],
        [],
        [
          3
        ],
        [
          8
        ],
        [
          13
        ],
        [],
        []
      ],
      "note": "Listed tithi-star combinations in either fortnight. Empty rows mean no listed match only."
    },
    "paksha_randhra_elapsed_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.paksha_randhra_elapsed_relief",
      "verse": "2.39",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.39",
        "printed_pages": [
          37
        ],
        "pdf_pages": [
          68
        ],
        "reading": "Initial ghatis on 4/6/8/9/12/14 are 8/9/14/25/10/9 respectively (commentary numerals). Heading specifically Paksharandhra relief.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "randhra_relief",
      "initial_ghati": [
        0,
        0,
        0,
        8,
        0,
        9,
        0,
        14,
        25,
        0,
        0,
        10,
        0,
        9,
        0
      ],
      "note": "Target-specific timing relief only after fixed nominal ghatis from a supplied exact enclosing tithi transit; policy explicitly selected. No necessity or broader relief inferred."
    },
    "bhadra_vishti_restriction": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_vishti_restriction",
      "verse": "2.49–51",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.49–51",
        "printed_pages": [
          40,
          41
        ],
        "pdf_pages": [
          71,
          72
        ],
        "reading": "Vishti half-tithis: bright 4 latter,8 former,11 latter,15 former; dark 3 latter,7 former,10 latter,14 former. Some authorities allow former-half at night and latter-half by day; others former-half after midday. Human realm: Leo Aquarius Pisces Cancer; heaven Aries Taurus Scorpio Gemini; otherwise underworld.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "half_tithi",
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
      "note": "Raw Vishti, independently read from Mala 2.49; not a judgment that all activities are forbidden."
    },
    "bhadra_realm": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_realm",
      "verse": "2.49–51",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.49–51",
        "printed_pages": [
          40,
          41
        ],
        "pdf_pages": [
          71,
          72
        ],
        "reading": "Vishti half-tithis: bright 4 latter,8 former,11 latter,15 former; dark 3 latter,7 former,10 latter,14 former. Some authorities allow former-half at night and latter-half by day; others former-half after midday. Human realm: Leo Aquarius Pisces Cancer; heaven Aries Taurus Scorpio Gemini; otherwise underworld.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "bhadra_realm",
      "note": "When Vishti is active, classify Moon's sign into human, heaven or underworld. No Bhadra means absent."
    },
    "bhadra_day_night_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_day_night_relief",
      "verse": "2.49–51",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.49–51",
        "printed_pages": [
          40,
          41
        ],
        "pdf_pages": [
          71,
          72
        ],
        "reading": "Vishti half-tithis: bright 4 latter,8 former,11 latter,15 former; dark 3 latter,7 former,10 latter,14 former. Some authorities allow former-half at night and latter-half by day; others former-half after midday. Human realm: Leo Aquarius Pisces Cancer; heaven Aries Taurus Scorpio Gemini; otherwise underworld.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "bhadra_day_night",
      "note": "Selected former-half at night, latter-half in physical daytime."
    },
    "bhadra_after_midday_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_after_midday_relief",
      "verse": "2.49–51",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.49–51",
        "printed_pages": [
          40,
          41
        ],
        "pdf_pages": [
          71,
          72
        ],
        "reading": "Vishti half-tithis: bright 4 latter,8 former,11 latter,15 former; dark 3 latter,7 former,10 latter,14 former. Some authorities allow former-half at night and latter-half by day; others former-half after midday. Human realm: Leo Aquarius Pisces Cancer; heaven Aries Taurus Scorpio Gemini; otherwise underworld.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "bhadra_midday",
      "note": "Separate alternate authority: former-half in daytime at or after physical midday under declared half-open convention. No nighttime inference."
    },
    "bhadra_nonhuman_realm_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_nonhuman_realm_relief",
      "verse": "2.49–51",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.49–51",
        "printed_pages": [
          40,
          41
        ],
        "pdf_pages": [
          71,
          72
        ],
        "reading": "Vishti half-tithis: bright 4 latter,8 former,11 latter,15 former; dark 3 latter,7 former,10 latter,14 former. Some authorities allow former-half at night and latter-half by day; others former-half after midday. Human realm: Leo Aquarius Pisces Cancer; heaven Aries Taurus Scorpio Gemini; otherwise underworld.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "bhadra_realm_relief",
      "note": "Specific nonhuman realm exception; source explicitly says fruit there, not here."
    },
    "bhadra_face_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_face_exclusion",
      "verse": "2.53",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.53",
        "printed_pages": [
          42
        ],
        "pdf_pages": [
          73
        ],
        "reading": "Bhadra face first five ghatis of quarter 1,2,3,4,4,3,2,1 in chronological eight occurrences; tail final three ghatis of quarter 4,1,2,3,3,2,1,4. Commentary states face not favorable, tail favorable.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "bhadra_face",
      "note": "Explicit normalized 30-ghati transit reconstruction: quarter-specific first 5/30 of exact Bhadra transit. Not an asserted fixed physical duration."
    },
    "bhadra_tail_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.bhadra_tail_relief",
      "verse": "2.53",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.53",
        "printed_pages": [
          42
        ],
        "pdf_pages": [
          73
        ],
        "reading": "Bhadra face first five ghatis of quarter 1,2,3,4,4,3,2,1 in chronological eight occurrences; tail final three ghatis of quarter 4,1,2,3,3,2,1,4. Commentary states face not favorable, tail favorable.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "bhadra_tail",
      "note": "Quarter-specific final 3/30 of exact Bhadra transit, selected normalized policy. Scoped to Vishti, not another restriction."
    },
    "natal_nadi_star_label": {
      "opt_in": true,
      "semantic": "muhurta-mala.natal_nadi_star_label",
      "verse": "2.58–59",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.58–59",
        "printed_pages": [
          43,
          44
        ],
        "pdf_pages": [
          74,
          75
        ],
        "reading": "Six individual natal-relative nadi stars: Janma 1, Karma 10, Sanghatika 16, Samudaya 18, Vinashaka 23, Manasa 25. Other desha/jati/abhisheka stars distinct; commentary qualifies adverse nature by affliction.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "relative_cycle_category",
      "input": "natal_moon_relative",
      "origin": "natal_nakshatra",
      "cycle": 27,
      "partition": [
        [
          "janma",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "karma",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "sanghatika",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "samudaya",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "vinashaka",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "manasa",
          1
        ],
        [
          "unlisted",
          1
        ],
        [
          "unlisted",
          1
        ]
      ],
      "note": "Individual six natal-relative labels only; not Nadi compatibility, caste identification or automatic adversity."
    },
    "nakshatra_visha_interval": {
      "opt_in": true,
      "semantic": "muhurta-mala.nakshatra_visha_interval",
      "verse": "2.60–62",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "2.60–62",
        "printed_pages": [
          44,
          45
        ],
        "pdf_pages": [
          75,
          76
        ],
        "reading": "Explicit Ashvini-first 27 onset ghati values; width four; commentary multiplies both by actual star-transit span and divides by 60; example Ashvini span 63 gives onset 52:30 and width 4:12.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mala_temporal_component",
      "component": "visha_interval",
      "table": [
        50,
        24,
        30,
        40,
        14,
        21,
        30,
        20,
        32,
        30,
        20,
        18,
        21,
        20,
        14,
        14,
        10,
        14,
        56,
        24,
        20,
        10,
        10,
        18,
        16,
        24,
        30
      ],
      "width_nadika": 4,
      "note": "Independent printed Mala onset table; generic shared transit scaling. Explicit exact star-transit evidence required. Quoted relief clause not silently borrowed from Martanda."
    },
    "nakshatra_nature": {
      "opt_in": true,
      "semantic": "muhurta-mala.nakshatra_nature",
      "verse": "3.2–5",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.2–5",
        "printed_pages": [
          59,
          60
        ],
        "pdf_pages": [
          90,
          91
        ],
        "reading": "Fixed Rohini and three Uttaras; moving Svati Punarvasu Shravana-triad; fierce Bharani Magha three Purvas; mixed Krttika Vishakha; quick Hasta Abhijit Pushya Ashvini; soft Anuradha Mrgashirsa Revati Citra; sharp Ashlesha Jyeshtha Mula Ardra. Weekdays Sun-first fixed moving fierce mixed quick soft sharp.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "category",
      "input": "nakshatra",
      "groups": {
        "fixed": [
          3,
          11,
          20,
          25
        ],
        "moving": [
          6,
          14,
          21,
          22,
          23
        ],
        "fierce": [
          1,
          9,
          10,
          19,
          24
        ],
        "mixed": [
          2,
          15
        ],
        "quick": [
          0,
          7,
          12
        ],
        "soft": [
          4,
          13,
          16,
          26
        ],
        "sharp": [
          5,
          8,
          17,
          18
        ]
      },
      "note": "Independent 27-star projection of Mālā list; Abhijit explicitly quick in source but omitted from this projection, not replaced or forced into another sector."
    },
    "weekday_nature": {
      "opt_in": true,
      "semantic": "muhurta-mala.weekday_nature",
      "verse": "3.2–5",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.2–5",
        "printed_pages": [
          59,
          60
        ],
        "pdf_pages": [
          90,
          91
        ],
        "reading": "Fixed Rohini and three Uttaras; moving Svati Punarvasu Shravana-triad; fierce Bharani Magha three Purvas; mixed Krttika Vishakha; quick Hasta Abhijit Pushya Ashvini; soft Anuradha Mrgashirsa Revati Citra; sharp Ashlesha Jyeshtha Mula Ardra. Weekdays Sun-first fixed moving fierce mixed quick soft sharp.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "category",
      "input": "vara",
      "groups": {
        "fixed": [
          0
        ],
        "moving": [
          1
        ],
        "fierce": [
          2
        ],
        "mixed": [
          3
        ],
        "quick": [
          4
        ],
        "soft": [
          5
        ],
        "sharp": [
          6
        ]
      },
      "note": "Sun-first, enclosing-sunrise weekday."
    },
    "activity_nakshatra_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.activity_nakshatra_match",
      "verse": "3.2–5",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.2–5",
        "printed_pages": [
          59,
          60
        ],
        "pdf_pages": [
          90,
          91
        ],
        "reading": "Fixed Rohini and three Uttaras; moving Svati Punarvasu Shravana-triad; fierce Bharani Magha three Purvas; mixed Krttika Vishakha; quick Hasta Abhijit Pushya Ashvini; soft Anuradha Mrgashirsa Revati Citra; sharp Ashlesha Jyeshtha Mula Ardra. Weekdays Sun-first fixed moving fierce mixed quick soft sharp.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "nature_match",
      "input": "nakshatra",
      "note": "Caller declares traditional activity nature; no arbitrary automatic mapping or actual outcome prediction."
    },
    "clothing_nakshatra_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.clothing_nakshatra_match",
      "verse": "3.6–7",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.6–7",
        "printed_pages": [
          60
        ],
        "pdf_pages": [
          91
        ],
        "reading": "Clothing and ornament wearing: fixed four, Ashvini, Hasta through Anuradha (five), Punarvasu/Pushya, Revati, Dhanishtha. Avoid Saturn/Mars/Moon weekdays and Rikta tithis. Verse 7 records a separate historical scope for married women's clothing and bathing.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        0,
        3,
        6,
        7,
        11,
        12,
        13,
        14,
        15,
        16,
        20,
        22,
        25,
        26
      ],
      "note": "Selected 27-star list, no claim that omitted stars are categorically prohibited.",
      "activity": "clothing"
    },
    "clothing_weekday_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.clothing_weekday_exclusion",
      "verse": "3.6–7",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.6–7",
        "printed_pages": [
          60
        ],
        "pdf_pages": [
          91
        ],
        "reading": "Clothing and ornament wearing: fixed four, Ashvini, Hasta through Anuradha (five), Punarvasu/Pushya, Revati, Dhanishtha. Avoid Saturn/Mars/Moon weekdays and Rikta tithis. Verse 7 records a separate historical scope for married women's clothing and bathing.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "vara",
      "matches": [
        1,
        2,
        6
      ],
      "note": "Three explicitly excluded weekdays.",
      "activity": "clothing"
    },
    "clothing_rikta_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.clothing_rikta_exclusion",
      "verse": "3.6–7",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.6–7",
        "printed_pages": [
          60
        ],
        "pdf_pages": [
          91
        ],
        "reading": "Clothing and ornament wearing: fixed four, Ashvini, Hasta through Anuradha (five), Punarvasu/Pushya, Revati, Dhanishtha. Avoid Saturn/Mars/Moon weekdays and Rikta tithis. Verse 7 records a separate historical scope for married women's clothing and bathing.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "tithi_class",
      "matches": [
        3
      ],
      "note": "Rikta tithi class, either fortnight.",
      "activity": "clothing"
    },
    "vidyarambha_nakshatra_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.vidyarambha_nakshatra_exclusion",
      "verse": "3.19–20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.19–20",
        "printed_pages": [
          64
        ],
        "pdf_pages": [
          95
        ],
        "reading": "Study starts in remaining sixteen stars, excluding Anuradha, Magha, four fixed stars, Revati, Jyeshtha, Vishakha, Krttika, Bharani. Tithis 10/6/5/2/3/12/11, Venus/Mercury/Jupiter weekdays; benefics in kendra/trikona. Alternate authority praises Mitra/fixed/Antya stars or Sunday; anadhyaya/pradosha and deficient Moon/Tara remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        1,
        2,
        3,
        9,
        11,
        15,
        16,
        17,
        20,
        25,
        26
      ],
      "note": "Eleven explicit exclusions; alternate view evaluated separately.",
      "activity": "vidyarambha"
    },
    "vidyarambha_nakshatra_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.vidyarambha_nakshatra_match",
      "verse": "3.19–20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.19–20",
        "printed_pages": [
          64
        ],
        "pdf_pages": [
          95
        ],
        "reading": "Study starts in remaining sixteen stars, excluding Anuradha, Magha, four fixed stars, Revati, Jyeshtha, Vishakha, Krttika, Bharani. Tithis 10/6/5/2/3/12/11, Venus/Mercury/Jupiter weekdays; benefics in kendra/trikona. Alternate authority praises Mitra/fixed/Antya stars or Sunday; anadhyaya/pradosha and deficient Moon/Tara remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        0,
        4,
        5,
        6,
        7,
        8,
        10,
        12,
        13,
        14,
        18,
        19,
        21,
        22,
        23,
        24
      ],
      "note": "Remaining sixteen stars under primary view.",
      "activity": "vidyarambha"
    },
    "vidyarambha_tithi_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.vidyarambha_tithi_match",
      "verse": "3.19–20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.19–20",
        "printed_pages": [
          64
        ],
        "pdf_pages": [
          95
        ],
        "reading": "Study starts in remaining sixteen stars, excluding Anuradha, Magha, four fixed stars, Revati, Jyeshtha, Vishakha, Krttika, Bharani. Tithis 10/6/5/2/3/12/11, Venus/Mercury/Jupiter weekdays; benefics in kendra/trikona. Alternate authority praises Mitra/fixed/Antya stars or Sunday; anadhyaya/pradosha and deficient Moon/Tara remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "tithi15",
      "matches": [
        1,
        2,
        4,
        5,
        9,
        10,
        11
      ],
      "note": "Seven named within-fortnight tithis; no assertion that this completes anadhyaya.",
      "activity": "vidyarambha"
    },
    "vidyarambha_weekday_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.vidyarambha_weekday_exclusion",
      "verse": "3.19–20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.19–20",
        "printed_pages": [
          64
        ],
        "pdf_pages": [
          95
        ],
        "reading": "Study starts in remaining sixteen stars, excluding Anuradha, Magha, four fixed stars, Revati, Jyeshtha, Vishakha, Krttika, Bharani. Tithis 10/6/5/2/3/12/11, Venus/Mercury/Jupiter weekdays; benefics in kendra/trikona. Alternate authority praises Mitra/fixed/Antya stars or Sunday; anadhyaya/pradosha and deficient Moon/Tara remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "vara",
      "matches": [
        0,
        1,
        2,
        6
      ],
      "note": "Complement of primary three weekdays; Sunday alternate separately selectable.",
      "activity": "vidyarambha"
    },
    "vidyarambha_alternate_star_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.vidyarambha_alternate_star_relief",
      "verse": "3.19–20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.19–20",
        "printed_pages": [
          64
        ],
        "pdf_pages": [
          95
        ],
        "reading": "Study starts in remaining sixteen stars, excluding Anuradha, Magha, four fixed stars, Revati, Jyeshtha, Vishakha, Krttika, Bharani. Tithis 10/6/5/2/3/12/11, Venus/Mercury/Jupiter weekdays; benefics in kendra/trikona. Alternate authority praises Mitra/fixed/Antya stars or Sunday; anadhyaya/pradosha and deficient Moon/Tara remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        3,
        11,
        16,
        20,
        25,
        26
      ],
      "note": "Mitra (Anuradha), fixed four, Antya (Revati); only star-target relief under alternate opinion.",
      "activity": "vidyarambha"
    },
    "vidyarambha_alternate_sunday_relief": {
      "opt_in": true,
      "semantic": "muhurta-mala.vidyarambha_alternate_sunday_relief",
      "verse": "3.19–20",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.19–20",
        "printed_pages": [
          64
        ],
        "pdf_pages": [
          95
        ],
        "reading": "Study starts in remaining sixteen stars, excluding Anuradha, Magha, four fixed stars, Revati, Jyeshtha, Vishakha, Krttika, Bharani. Tithis 10/6/5/2/3/12/11, Venus/Mercury/Jupiter weekdays; benefics in kendra/trikona. Alternate authority praises Mitra/fixed/Antya stars or Sunday; anadhyaya/pradosha and deficient Moon/Tara remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "vara",
      "matches": [
        0
      ],
      "note": "Sunday alone; distinct alternate authority.",
      "activity": "vidyarambha"
    },
    "jewellery_making_nakshatra_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.jewellery_making_nakshatra_match",
      "verse": "3.13",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.13",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          93
        ],
        "reading": "Making ornaments: moving, quick, fixed stars; Monday Mercury Jupiter Venus weekdays. Other weekdays also permitted if Tripushkara. Commentary explicitly refers to earlier Tripushkara.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        0,
        3,
        6,
        7,
        11,
        12,
        14,
        20,
        21,
        22,
        23,
        25
      ],
      "note": "Selected 27-star projection; Abhijit omitted from quick group as before.",
      "activity": "jewellery_making"
    },
    "jewellery_making_weekday_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.jewellery_making_weekday_exclusion",
      "verse": "3.13",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.13",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          93
        ],
        "reading": "Making ornaments: moving, quick, fixed stars; Monday Mercury Jupiter Venus weekdays. Other weekdays also permitted if Tripushkara. Commentary explicitly refers to earlier Tripushkara.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "vara",
      "matches": [
        0,
        2,
        6
      ],
      "note": "Other weekdays are specifically qualified by Tripushkara; raw weekday membership only.",
      "activity": "jewellery_making"
    },
    "boat_building_nakshatra_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.boat_building_nakshatra_match",
      "verse": "3.18",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.18",
        "printed_pages": [
          63
        ],
        "pdf_pages": [
          94
        ],
        "reading": "Boat construction in nineteen stars excluding Magha, Bharani, Krttika, Rohini, Jyeshtha, Ashlesha, Ardra, Vishakha; Sunday Thursday Friday. Separate boat launch/travel conditions quoted from Dipika; not borrowed.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        0,
        4,
        6,
        7,
        10,
        11,
        12,
        13,
        14,
        16,
        18,
        19,
        20,
        21,
        22,
        23,
        24,
        25,
        26
      ],
      "note": "Nineteen selected stars; independent construction scope.",
      "activity": "boat_building"
    },
    "boat_building_weekday_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.boat_building_weekday_match",
      "verse": "3.18",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.18",
        "printed_pages": [
          63
        ],
        "pdf_pages": [
          94
        ],
        "reading": "Boat construction in nineteen stars excluding Magha, Bharani, Krttika, Rohini, Jyeshtha, Ashlesha, Ardra, Vishakha; Sunday Thursday Friday. Separate boat launch/travel conditions quoted from Dipika; not borrowed.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "vara",
      "matches": [
        0,
        4,
        5
      ],
      "note": "Three named weekdays.",
      "activity": "boat_building"
    },
    "reservoir_excavation_planetary_support": {
      "opt_in": true,
      "semantic": "muhurta-mala.reservoir_excavation_planetary_support",
      "verse": "3.25",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.25",
        "printed_pages": [
          66
        ],
        "pdf_pages": [
          97
        ],
        "reading": "Jupiter or Mercury in Lagna, Venus in tenth (khe), Moon in water signs; further malefic qualification is separate. Star list and Abhijit convention not settled.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "reservoir_excavation",
      "kind": "mala_activity_component",
      "component": "reservoir_support",
      "note": "Selected joint whole-sign support: Jupiter or Mercury in 1, Venus in 10, Moon in Cancer/Scorpio/Pisces (declared water-sign convention). Does not infer the remaining malefic qualification or overall suitability."
    },
    "shaving_weekday_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shaving_weekday_exclusion",
      "verse": "3.26, 3.30–31",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.26, 3.30–31",
        "printed_pages": [
          66,
          67
        ],
        "pdf_pages": [
          97,
          98
        ],
        "reading": "Shaving excluded on Sun/Mars/Saturn weekdays, at night or twilight; after anointing, eating, bathing, adornment; at commencement of battle or on journey. Natal star praised generally but not in shaving. Selected scope only.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "shaving",
      "kind": "mask",
      "input": "vara",
      "matches": [
        0,
        2,
        6
      ],
      "note": "Three explicitly excluded weekdays under enclosing sunrise."
    },
    "shaving_night_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shaving_night_exclusion",
      "verse": "3.26, 3.30–31",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.26, 3.30–31",
        "printed_pages": [
          66,
          67
        ],
        "pdf_pages": [
          97,
          98
        ],
        "reading": "Shaving excluded on Sun/Mars/Saturn weekdays, at night or twilight; after anointing, eating, bathing, adornment; at commencement of battle or on journey. Natal star praised generally but not in shaving. Selected scope only.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "shaving",
      "kind": "mala_activity_component",
      "component": "night",
      "note": "Physical night, sunset inclusive."
    },
    "shaving_twilight_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shaving_twilight_exclusion",
      "verse": "3.26, 3.30–31",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.26, 3.30–31",
        "printed_pages": [
          66,
          67
        ],
        "pdf_pages": [
          97,
          98
        ],
        "reading": "Shaving excluded on Sun/Mars/Saturn weekdays, at night or twilight; after anointing, eating, bathing, adornment; at commencement of battle or on journey. Natal star praised generally but not in shaving. Selected scope only.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "shaving",
      "kind": "mala_activity_component",
      "component": "twilight",
      "note": "Independently supplied current twilight/not twilight; no duration inferred."
    },
    "shaving_circumstance_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shaving_circumstance_exclusion",
      "verse": "3.26, 3.30–31",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.26, 3.30–31",
        "printed_pages": [
          66,
          67
        ],
        "pdf_pages": [
          97,
          98
        ],
        "reading": "Shaving excluded on Sun/Mars/Saturn weekdays, at night or twilight; after anointing, eating, bathing, adornment; at commencement of battle or on journey. Natal star praised generally but not in shaving. Selected scope only.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "shaving",
      "kind": "mala_activity_component",
      "component": "circumstances",
      "note": "Six independently attested circumstances: after anointing/eating/bathing/adornment, battle commencement or journey. Known true determines the raw OR, complete explicit negatives needed for false."
    },
    "shaving_natal_star_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.shaving_natal_star_exclusion",
      "verse": "3.26, 3.30–31",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.26, 3.30–31",
        "printed_pages": [
          66,
          67
        ],
        "pdf_pages": [
          97,
          98
        ],
        "reading": "Shaving excluded on Sun/Mars/Saturn weekdays, at night or twilight; after anointing, eating, bathing, adornment; at commencement of battle or on journey. Natal star praised generally but not in shaving. Selected scope only.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "shaving",
      "kind": "mala_activity_component",
      "component": "natal_star",
      "note": "Current star equals independently supplied natal star in compatible 27-star convention. No general natal-star restriction inferred."
    },
    "crop_transplanting_nakshatra_match": {
      "opt_in": true,
      "semantic": "muhurta-mala.crop_transplanting_nakshatra_match",
      "verse": "3.40–41",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.40–41",
        "printed_pages": [
          70
        ],
        "pdf_pages": [
          101
        ],
        "reading": "Transplanting lists Vishakha, Uttaraphalguni, Uttarabhadrapada, Mula, Rohini, Shatataraka. Following verse gives four internal then three external from Krittika, including Abhijit among the external group.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "crop_transplanting",
      "kind": "mask",
      "input": "nakshatra",
      "matches": [
        3,
        11,
        15,
        18,
        23,
        25
      ],
      "note": "Six named stars only; no other condition inferred."
    },
    "crop_work_nakshatra_site": {
      "opt_in": true,
      "semantic": "muhurta-mala.crop_work_nakshatra_site",
      "verse": "3.40–41",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.40–41",
        "printed_pages": [
          70
        ],
        "pdf_pages": [
          101
        ],
        "reading": "Transplanting lists Vishakha, Uttaraphalguni, Uttarabhadrapada, Mula, Rohini, Shatataraka. Following verse gives four internal then three external from Krittika, including Abhijit among the external group.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "crop_transplanting",
      "kind": "category",
      "input": "nakshatra",
      "groups": {
        "interior": [
          2,
          3,
          4,
          5,
          9,
          10,
          11,
          12,
          16,
          17,
          18,
          19,
          22,
          23,
          24,
          25
        ],
        "exterior": [
          0,
          1,
          6,
          7,
          8,
          13,
          14,
          15,
          20,
          21,
          26
        ]
      },
      "note": "Classify four internal and three external in 28-star order beginning Krittika, including Abhijit in external group. Canonical 27-star projection omits Abhijit after classification, not before grouping. Label only, no physical site inferred."
    },
    "grain_harvesting_fixed_lagna_support": {
      "opt_in": true,
      "semantic": "muhurta-mala.grain_harvesting_fixed_lagna_support",
      "verse": "3.49",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.49",
        "printed_pages": [
          71,
          72
        ],
        "pdf_pages": [
          102,
          103
        ],
        "reading": "Harvesting grain in fixed Lagna; commentary excludes Tuesday and Saturday. Full star list not selected in this pass.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "grain_harvesting",
      "kind": "mask",
      "input": "lagna_sign",
      "matches": [
        1,
        4,
        7,
        10
      ],
      "note": "Four fixed signs; not complete harvest suitability."
    },
    "grain_harvesting_weekday_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-mala.grain_harvesting_weekday_exclusion",
      "verse": "3.49",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.49",
        "printed_pages": [
          71,
          72
        ],
        "pdf_pages": [
          102,
          103
        ],
        "reading": "Harvesting grain in fixed Lagna; commentary excludes Tuesday and Saturday. Full star list not selected in this pass.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "grain_harvesting",
      "kind": "mask",
      "input": "vara",
      "matches": [
        2,
        6
      ],
      "note": "Mars/Saturn weekdays."
    },
    "agni_vasa_residence": {
      "kind": "mala_agni_vasa",
      "component": "residence",
      "semantic": "muhurta-mala.agni_vasa_residence",
      "verse": "3.61–62 root and Saundaryabodhini commentary",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.61–62 root and Saundaryabodhini commentary",
        "printed_pages": [
          75
        ],
        "pdf_pages": [
          106
        ],
        "reading": "Current tithi counted from bright Pratipada, increased by one and joined with current weekday, divided by four. Commentary: zero or three earth, two underworld, one heaven. Earth homa is associated with happiness; underworld with loss of wealth, heaven with loss of life. The passage excludes samskara, nitya and naimittika rites from this consideration; other historical exclusions remain to be collated.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "sacred_fire",
      "note": "One-based bright-first monthly tithi and one-based Sunday-first enclosing weekday; add one, modulo four. Weekday origin and sunrise boundary are declared computational conventions."
    },
    "agni_vasa_applicable": {
      "kind": "mala_agni_vasa",
      "component": "applicable",
      "semantic": "muhurta-mala.agni_vasa_applicable",
      "verse": "3.61–62 root and Saundaryabodhini commentary",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.61–62 root and Saundaryabodhini commentary",
        "printed_pages": [
          75
        ],
        "pdf_pages": [
          106
        ],
        "reading": "Current tithi counted from bright Pratipada, increased by one and joined with current weekday, divided by four. Commentary: zero or three earth, two underworld, one heaven. Earth homa is associated with happiness; underworld with loss of wealth, heaven with loss of life. The passage excludes samskara, nitya and naimittika rites from this consideration; other historical exclusions remain to be collated.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "sacred_fire",
      "note": "Explicit ritual scope: elective_homa only; samskara/nitya/naimittika exempt. Other scopes unresolved, not forced into elective homa."
    },
    "agni_vasa_adverse_restriction": {
      "kind": "mala_agni_vasa",
      "component": "adverse",
      "semantic": "muhurta-mala.agni_vasa_adverse_restriction",
      "verse": "3.61–62 root and Saundaryabodhini commentary",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.61–62 root and Saundaryabodhini commentary",
        "printed_pages": [
          75
        ],
        "pdf_pages": [
          106
        ],
        "reading": "Current tithi counted from bright Pratipada, increased by one and joined with current weekday, divided by four. Commentary: zero or three earth, two underworld, one heaven. Earth homa is associated with happiness; underworld with loss of wealth, heaven with loss of life. The passage excludes samskara, nitya and naimittika rites from this consideration; other historical exclusions remain to be collated.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "sacred_fire",
      "note": "Selected applicable homa with heaven or underworld residence. No forecast of actual harm."
    },
    "agni_vasa_earth_support": {
      "kind": "mala_agni_vasa",
      "component": "support",
      "semantic": "muhurta-mala.agni_vasa_earth_support",
      "verse": "3.61–62 root and Saundaryabodhini commentary",
      "source": "https://virasat.dcpune.ac.in/jspui/handle/123456789/51141",
      "source_witness_id": "mala_deccan_025268",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "mala_deccan_025268",
        "verse": "3.61–62 root and Saundaryabodhini commentary",
        "printed_pages": [
          75
        ],
        "pdf_pages": [
          106
        ],
        "reading": "Current tithi counted from bright Pratipada, increased by one and joined with current weekday, divided by four. Commentary: zero or three earth, two underworld, one heaven. Earth homa is associated with happiness; underworld with loss of wealth, heaven with loss of life. The passage excludes samskara, nitya and naimittika rites from this consideration; other historical exclusions remain to be collated.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "sacred_fire",
      "note": "Selected applicable homa with earth residence. No blanket cancellation or guarantee."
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
      "status": "selected_printed_passages_checked",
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
      ],
      "local_evidence_id": "mala_deccan_025268",
      "sha256": "ac05c0df854162f70a59af0f19965bf2835784fdc7e8aa176c4686408572db6b",
      "note": "Uploaded Deccan copy, title PDF12, printed p.1 PDF32, terminal p.218 PDF249. Selected rule pages checked, not full sequence collation. The two uploaded DLI 405996 PDFs are byte-identical."
    },
    "mumbai_ms_00000322": {
      "status": "catalogue_only",
      "source": "https://granthsanjeevani.com/jspui/handle/123456789/16456",
      "extent": "40 folios; not identified as DLI print"
    },
    "kane_bhau_daji_excerpt": {
      "status": "secondary_quote_only",
      "source": "https://vishvasa.github.io/notes/sapiens/branches/Aryan/satem/indo-iranian/indo-aryan/india/pramANa-studies/polity/polity_kane-1930/85/"
    },
    "dli_2015_312413": {
      "source": "https://archive.org/details/in.ernet.dli.2015.312413",
      "ocr": "https://archive.org/stream/in.ernet.dli.2015.312413/2015.312413.Muhurt-Mala_djvu.txt",
      "status": "edition_identity_pending",
      "catalogued_scan_pages": 209,
      "catalogued_date": "1806 (era unverified)",
      "relationship_to_dli_2015_405996": "Same library and scan metadata; alternate archive record, not assumed an independent edition",
      "completeness": "OCR readable in selected passages; printed collation and complete coverage unverified"
    }
  }
})
const manifest=C.manifest("muhurta-mala","mala","raghunatha-selected-catalog",profile,["malaNumerals","janmaRashi","explicitStar28","yogaTransit","malaBala","malaLunarAge","malaDaylight","malaUndertaking","cintamaniGocara","cintamaniMoonModifiers","malaMoonGocara","malaPhysicalCycle","sunrise","lunarMonth","malaTithiInterval","malaBhadraInterval","malaNakshatraInterval","malaShavingContext","housePolicy","natalNakshatra","malaAgniVasa"],"active")
const adapter={evaluate:({c,o,d,meta,out,key,p})=>{if(d.kind==='mala_agni_vasa'){out.results[key]={...require('./mala-agni-vasa.cjs').evaluate(c,o,d),...meta};return true}if(d.kind==='mala_activity_component'){out.results[key]={...require('./mala-activity-core.cjs').evaluate(c,o,d),...meta};return true}if(d.kind==='mala_temporal_component'){out.results[key]={...require('./mala-temporal.cjs').evaluate(c,o,d),...meta};return true}if(d.kind==='source_time_component'){out.results[key]={...require('./consolidated-source-time.cjs').evaluate(c,o,d),...meta};return true}if(d.kind==='mala_bala_component'){out.results[key]={...require('./mala-bala.cjs').evaluate(c,o,d),...meta};return true}if(d.kind==='mala_word_numeral'||d.kind==='mala_digit_sequence'){out.results[key]={...require('../mala-numerals.cjs').evaluate(key,o,p),...meta};return true}return false}}
module.exports={profile,manifest,adapter}
