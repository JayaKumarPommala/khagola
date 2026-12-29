'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Mahādeva Bhaṭṭa",
  "edition": "Pramāṇa partial transcription of Muhūrtadīpaka with Mohanabodhinī; print collation pending",
  "source_tier": "digital_transcription_provisional",
  "sources": [
    "https://indike.org/pramana/in.astro.muhurta.nibandha.laghu.muhurtadipaka-mahadeva",
    "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
    "https://sa.wikisource.org/wiki/मुहूर्तदीपकः"
  ],
  "fields": {
    "coronation_rikta_exclusion": {
      "verse": "2.30",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "coronation_rikta_raw_exclusion",
      "matches": [
        3,
        8,
        13
      ],
      "activity": "coronation",
      "note": "Only Riktā exclusion; not the complete coronation rule."
    },
    "solar_dagdha": {
      "verse": "1.3; Mahādeva's own commentary",
      "kind": "rashi_tithi",
      "input": "tithi15",
      "semantic": "solar_rashi_tithi_dagdha_raw",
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
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Main verse and explicit gloss: six even tithis excluding 14, in paired solar signs. Applies to both pakshas as an explicit paksha-independent interpretation (no paksha restriction in this passage). The OCR of an adjacent quoted parallel verse reads Ghata instead of Tauli in the final pair; retain the main text and gloss, not that parallel. Raw restriction for shubhakarya, not full applicability or cancellation. Printed collation pending.",
      "index_basis": "zero_based_tithi15_with_meṣa_first_solar_sign"
    },
    "siddha_tithi": {
      "verse": "1.2",
      "kind": "dipaka_weekday_pair",
      "input": "tithi15",
      "semantic": "tithi_class_sunrise_weekday_pair",
      "by_class": [
        5,
        3,
        2,
        6,
        4
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Sunday zero; requires explicit opt-in scaled Dīpaka weekday geometry. Source pairing established; boundary interpretation provisional. Shared legacy semantic ID describes the same class-weekday pairing; rule context identifies the distinct shifted weekday policy."
    },
    "marriage_rules": {
      "kind": "pending",
      "note": "Umbrella remains pending: complete marriage conditions and exceptions not implemented; see independent raw predicates."
    },
    "study_rules": {
      "kind": "pending",
      "note": "Umbrella remains pending: Vidyārambha 2.27 and Mauñjī 2.26 partial raw predicates; preceding-day anadhyāya, age/month, lagna/planet strength and full activity suitability remain unevaluated."
    },
    "jupiter_magha_marriage_exclusion": {
      "verse": "3.5",
      "kind": "mask",
      "input": "jupiter_nakshatra",
      "semantic": "marriage_jupiter_magha_raw_exclusion",
      "matches": [
        9
      ],
      "activity": "marriage",
      "note": "Raw Maghā restriction within the Siṃha Jupiter discussion; geographical qualifications and other conditions remain unevaluated."
    },
    "vara_pravritti": {
      "verse": "1.7",
      "kind": "dipaka_boundary",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Exact scaled-span hypothesis, not printed-collated. Requires supplied adjacent physical cycles."
    },
    "varavela": {
      "verse": "1.7",
      "kind": "dipaka_weekday_slot",
      "input": "dipaka_vara",
      "semantic": "dipaka_varavela_slot",
      "table": [
        4,
        7,
        2,
        5,
        8,
        3,
        6
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "One-based eighth of daylight; affine modulo 8. Raw slot ordinal only; do not shift physical sunrise/sunset. Weekday policy provisional and explicit."
    },
    "kulika_day": {
      "verse": "1.7",
      "kind": "dipaka_weekday_slot",
      "input": "dipaka_vara",
      "semantic": "dipaka_kulika_day_slot",
      "table": [
        14,
        12,
        10,
        8,
        6,
        4,
        2
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "One-based daytime muhūrta slot. Raw slot ordinal only; do not shift physical sunrise/sunset. Weekday policy provisional and explicit."
    },
    "kulika_night": {
      "verse": "1.7",
      "kind": "dipaka_weekday_slot",
      "input": "dipaka_vara",
      "semantic": "dipaka_kulika_night_slot",
      "table": [
        13,
        11,
        9,
        7,
        5,
        3,
        1
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "One-based nighttime muhūrta slot. Raw slot ordinal only; do not shift physical sunrise/sunset. Weekday policy provisional and explicit."
    },
    "nakshatra_nature": {
      "verse": "1.5",
      "kind": "category",
      "input": "nakshatra",
      "semantic": "nakshatra_nature_27_projection",
      "groups": {
        "fixed": [
          3,
          11,
          20,
          25
        ],
        "fierce": [
          1,
          9,
          10,
          19,
          24
        ],
        "moving": [
          6,
          14,
          21,
          22,
          23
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
        "mixed": [
          2,
          15
        ],
        "sharp": [
          5,
          8,
          17,
          18
        ]
      },
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Independent verse list; 27-sector projection omits source Abhijit."
    },
    "krakaca_tithi": {
      "verse": "1.6–1.6-2",
      "kind": "dipaka_weekday_tithi",
      "input": "tithi15",
      "semantic": "dipaka_krakaca_raw",
      "by_weekday": [
        11,
        10,
        9,
        8,
        7,
        6,
        5
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Commentary gives Dvādaśī Sunday through Ṣaṣṭhī Saturday; zero-based within pakṣa. Requires explicit Dīpaka weekday."
    },
    "tara_ordinal": {
      "verse": "1.13",
      "kind": "relative_cycle_category",
      "input": "natal_moon_relative",
      "semantic": "dipaka_tara_ordinal_1_to_9",
      "origin": "natal_nakshatra",
      "cycle": 9,
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Inclusive count from supplied natal star; zero remainder represents 9. 27 equal sectors explicitly assumed. No outcome prediction."
    },
    "tara_raw_exclusion": {
      "verse": "1.13",
      "kind": "relative_cycle_mask",
      "input": "natal_moon_relative",
      "semantic": "dipaka_tara_raw_exclusion",
      "origin": "natal_nakshatra",
      "cycle": 9,
      "matches": [
        2,
        4,
        6
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Third, fifth, seventh ordinal classes; raw traditional classification, not a suitability judgement."
    },
    "travel_yoga_remainder": {
      "verse": "1.13",
      "kind": "relative_cycle_category",
      "input": "sun_moon_relative",
      "semantic": "dipaka_travel_solar_count_mod7",
      "origin": "sun_nakshatra",
      "cycle": 7,
      "ordinal": "raw_remainder",
      "activity": "travel",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Inclusive solar-to-lunar star count modulo seven. Main verse and commentary differ on Āḍala qualification; no good/bad flag inferred."
    },
    "travel_bhrama_adala_labels": {
      "kind": "metadata",
      "verse": "1.13 commentary",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "value": [
        "Bhrama: remainders 3 or 6",
        "Āḍala: remainders 0 or 2"
      ],
      "note": "Names recorded from commentary; main verse and commentary differ on Āḍala qualification. No outcome inferred."
    },
    "marriage_nakshatra_match": {
      "verse": "1.14",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_marriage_nakshatra_raw_match",
      "matches": [
        3,
        4,
        9,
        11,
        12,
        14,
        16,
        18,
        20,
        25,
        26
      ],
      "activity": "marriage",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Eleven stars; other restrictions and cancellations separate."
    },
    "marriage_rikta_exclusion": {
      "verse": "1.14",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "dipaka_marriage_rikta_raw",
      "matches": [
        3,
        8,
        13
      ],
      "activity": "marriage",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Raw Riktā membership only; Pratipadā and new-moon adjoining day ownership remain separately unresolved."
    },
    "marriage_vishti_exclusion": {
      "verse": "1.14",
      "kind": "mask",
      "input": "half_tithi",
      "semantic": "dipaka_marriage_vishti_raw",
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
      "activity": "marriage",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Text specifies Viṣṭi; conventional half-tithi index reconstruction, not a numeric sequence in this verse."
    },
    "bridal_entry_nakshatra_match": {
      "verse": "1.16",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_bridal_entry_nakshatra_raw",
      "matches": [
        0,
        3,
        4,
        7,
        9,
        11,
        12,
        13,
        14,
        16,
        18,
        20,
        21,
        22,
        25,
        26
      ],
      "activity": "bridal_entry",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "27-sector projection of listed fixed, quick and soft groups and separately named stars; Abhijit not projected."
    },
    "bridal_entry_rikta_exclusion": {
      "verse": "1.16",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "dipaka_bridal_entry_rikta_raw",
      "matches": [
        3,
        8,
        13
      ],
      "activity": "bridal_entry",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Only explicit Riktā condition; ambiguous bhadrikā and further restrictions deferred."
    },
    "bridal_entry_weekday_exclusion": {
      "verse": "1.16",
      "kind": "mask",
      "input": "dipaka_vara",
      "semantic": "dipaka_bridal_entry_weekday_raw",
      "matches": [
        0,
        2,
        3
      ],
      "activity": "bridal_entry",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Sunday, Tuesday, Wednesday; explicit Dīpaka weekday policy required."
    },
    "horse_cakra_sector": {
      "verse": "continuous verse 45",
      "kind": "relative_cycle_category",
      "input": "sun_moon_relative",
      "semantic": "dipaka_horse_cakra_sector_27",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "partition": [
        [
          "head",
          3
        ],
        [
          "mouth",
          3
        ],
        [
          "heart",
          5
        ],
        [
          "feet",
          8
        ],
        [
          "tail",
          4
        ],
        [
          "back",
          4
        ]
      ],
      "activity": "horse_rite",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "note": "Commentary chooses solar star as inclusive start, while recording an alternative horse-name star origin. Only solar-origin labels implemented; no prediction or alternate origin inferred."
    },
    "varavela_active": {
      "verse": "1.7",
      "kind": "dipaka_physical_window",
      "input": "dipaka_vara",
      "semantic": "dipaka_varavela_physical_window_raw",
      "table": [
        4,
        7,
        2,
        5,
        8,
        3,
        6
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Verse 1.7 ordinal; explicit reconstruction partitions physical daylight into 8 (Vāravelā) or 15 (Kulika) equal pieces, night into 15 for night Kulika; intersect with shifted weekday ownership. Night partition and intersection conventions are declared interpretations, not independently printed-collated. Raw time membership only.",
      "opt_in": true
    },
    "kulika_day_active": {
      "verse": "1.7",
      "kind": "dipaka_physical_window",
      "input": "dipaka_vara",
      "semantic": "dipaka_kulika_day_physical_window_raw",
      "table": [
        14,
        12,
        10,
        8,
        6,
        4,
        2
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Verse 1.7 ordinal; explicit reconstruction partitions physical daylight into 8 (Vāravelā) or 15 (Kulika) equal pieces, night into 15 for night Kulika; intersect with shifted weekday ownership. Night partition and intersection conventions are declared interpretations, not independently printed-collated. Raw time membership only.",
      "opt_in": true
    },
    "kulika_night_active": {
      "verse": "1.7",
      "kind": "dipaka_physical_window",
      "input": "dipaka_vara",
      "semantic": "dipaka_kulika_night_physical_window_raw",
      "table": [
        13,
        11,
        9,
        7,
        5,
        3,
        1
      ],
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "note": "Verse 1.7 ordinal; explicit reconstruction partitions physical daylight into 8 (Vāravelā) or 15 (Kulika) equal pieces, night into 15 for night Kulika; intersect with shifted weekday ownership. Night partition and intersection conventions are declared interpretations, not independently printed-collated. Raw time membership only.",
      "opt_in": true
    },
    "ghata_tithi": {
      "verse": "3.56; digital reading and commentary",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "tithi_class",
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
      "domain": 5,
      "semantic": "dipaka_ghata_tithi_raw",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "Independent raw predicate, Meṣa-first natal rāśi and zero-based target; printed collation pending."
    },
    "ghata_vara": {
      "verse": "3.56; digital reading and commentary",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "dipaka_vara",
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
      "domain": 7,
      "semantic": "dipaka_ghata_vara_raw",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_candidate",
      "opt_in": true,
      "candidate_policy": "digital_weekday_candidate",
      "note": "Candidate entire weekday sequence with consecutive Venus entries, printed alignment pending. Explicit candidate selection and Dīpaka shifted weekday required."
    },
    "ghata_nakshatra": {
      "verse": "3.56; digital reading and commentary",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "nakshatra",
      "table": [
        9,
        12,
        14,
        16,
        18,
        21,
        19,
        26,
        1,
        3,
        5,
        8
      ],
      "domain": 27,
      "semantic": "dipaka_ghata_nakshatra_raw",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "27-star projection; Śravaṇa index 21. Printed collation pending."
    },
    "ghata_candra": {
      "verse": "3.56; digital reading and commentary",
      "kind": "indexed_predicate",
      "origin": "janma_rashi",
      "input": "lunar_rashi",
      "table": [
        0,
        4,
        8,
        1,
        5,
        9,
        2,
        6,
        3,
        7,
        10,
        11
      ],
      "domain": 12,
      "semantic": "dipaka_ghata_candra_raw",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "note": "Independent raw predicate, Meṣa-first natal rāśi and zero-based target; printed collation pending."
    },
    "pancashalaka_vedha": {
      "verse": "1.12–13 commentary",
      "kind": "dipaka_vedha_graph",
      "semantic": "dipaka_pancashalaka_28_vedha",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_text_attested",
      "opt_in": true,
      "explicit_pairs": [
        [
          3,
          21
        ]
      ],
      "candidate_pairs": [
        [
          3,
          21
        ],
        [
          1,
          16
        ],
        [
          4,
          20
        ],
        [
          9,
          22
        ],
        [
          12,
          26
        ],
        [
          14,
          24
        ],
        [
          6,
          18
        ],
        [
          11,
          27
        ],
        [
          0,
          10
        ],
        [
          2,
          15
        ],
        [
          5,
          19
        ],
        [
          7,
          17
        ],
        [
          8,
          23
        ],
        [
          13,
          25
        ]
      ],
      "note": "Rohiṇī–Abhijit is the explicitly verified pair; all other edges in candidate graph are uncollated reconstruction candidates, not attributed as explicit Mahādeva readings. No secondary or printed profile enabled. Explicit Abhijit-inclusive discrete indices only. Per-edge evidence separates explicit Dipaka evidence, candidate reconstruction, and comparative five-line or seven-line source support. Comparative evidence does not promote the Dipaka rule.",
      "edge_evidence": [
        {
          "pair": [
            3,
            21
          ],
          "dipaka_source_tier": "digital_text_attested",
          "dipaka_source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            1,
            16
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            4,
            20
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            9,
            22
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            12,
            26
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            14,
            24
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            6,
            18
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            11,
            27
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 54 (digital 6.56), with commentary",
              "graph": "pancashalaka",
              "source": "https://jainqq.org/booktext/Muhurt_Chintamani/002342",
              "parallel_transcription": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6"
            }
          ]
        },
        {
          "pair": [
            0,
            10
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 55 (digital 6.57)",
              "graph": "saptashalaka",
              "source": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6",
              "qualification": "Same endpoints in a different graph; not evidence for five-line graph membership."
            }
          ]
        },
        {
          "pair": [
            2,
            15
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": []
        },
        {
          "pair": [
            5,
            19
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 55 (digital 6.57)",
              "graph": "saptashalaka",
              "source": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6",
              "qualification": "Same endpoints in a different graph; not evidence for five-line graph membership."
            }
          ]
        },
        {
          "pair": [
            7,
            17
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 55 (digital 6.57)",
              "graph": "saptashalaka",
              "source": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6",
              "qualification": "Same endpoints in a different graph; not evidence for five-line graph membership."
            }
          ]
        },
        {
          "pair": [
            8,
            23
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": []
        },
        {
          "pair": [
            13,
            25
          ],
          "dipaka_source_tier": "geometric_reconstruction",
          "dipaka_source": null,
          "comparative_evidence": [
            {
              "source_tier": "secondary_muhurta_literature",
              "work": "muhurta-cintamani",
              "verse": "Marriage 55 (digital 6.57)",
              "graph": "saptashalaka",
              "source": "https://vedicpupil.in/library/books/muhurta-chintamani/chapter-6",
              "qualification": "Same endpoints in a different graph; not evidence for five-line graph membership."
            }
          ]
        }
      ]
    },
    "abhijit_overlay": {
      "verse": "1.12–13 commentary",
      "kind": "dipaka_angular_overlay",
      "semantic": "dipaka_abhijit_overlay_membership",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "start_deg": "830/3",
      "width_deg": "38/9",
      "policy": "final_quarter_uttarashadha_first_fifteenth_shravana",
      "note": "Candidate angular interpretation of fractional star extents on 27 equal sectors, not a printed-collated angular rule. Overlaps existing sectors without replacing their classifications."
    },
    "marriage_solar_pisces_exclusion": {
      "verse": "1.14 commentary",
      "kind": "mask",
      "input": "solar_rashi",
      "semantic": "dipaka_marriage_solar_pisces_exclusion_raw",
      "matches": [
        11
      ],
      "activity": "marriage",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "note": "Raw Pisces solar sign exclusion from explicit śaphara/Mīna gloss; northward solar course, season, other restrictions and exceptions remain independent. Equal sidereal sectors are the declared reconstruction.",
      "opt_in": true
    },
    "marriage_new_moon_adjacent_exclusion": {
      "verse": "1.14 commentary and attributed adjacent-tithi quotation",
      "kind": "mask",
      "input": "tithi30",
      "semantic": "dipaka_marriage_new_moon_adjacent_exclusion_raw",
      "matches": [
        0,
        28,
        29
      ],
      "activity": "marriage",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "note": "Raw angular monthly tithi membership for dark Caturdaśī, Amāvāsyā and following bright Pratipadā. Commentary explicitly names the new-moon adjacent pair. Does not claim all Pratipadā ownership or resolve civil-day overlap.",
      "opt_in": true
    },
    "vidyarambha_nakshatra_match": {
      "verse": "2.27; continuous verse 27",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_vidyarambha_nakshatra_match_raw",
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
        24
      ],
      "activity": "vidyarambha",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Fourteen stars from explicit commentary: Mūla/Aśvinī, five from Mṛgaśīrṣa, three from Hasta, Śravaṇa, three Pūrvā stars. Raw 27-sector classification only.",
      "opt_in": true
    },
    "vidyarambha_weekday_match": {
      "verse": "2.27; continuous verse 27",
      "kind": "mask",
      "input": "dipaka_vara",
      "semantic": "dipaka_vidyarambha_weekday_match_raw",
      "matches": [
        0,
        3,
        4,
        5
      ],
      "activity": "vidyarambha",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Sunday, Wednesday, Thursday, Friday. Explicit Dīpaka weekday geometry required.",
      "opt_in": true
    },
    "vidyarambha_tithi_core_exclusion": {
      "verse": "2.27 commentary; continuous verse 27",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "dipaka_vidyarambha_tithi_core_exclusion_raw",
      "matches": [
        0,
        3,
        7,
        8,
        12,
        13,
        14
      ],
      "activity": "vidyarambha",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Raw core list: Pratipadā, Caturthī, Aṣṭamī, Navamī, Trayodaśī, Caturdaśī, both terminal tithis (full/new moon). Pakṣa-independent for unqualified ordinals. Previous-day anadhyāya conditions and separately quoted list are not inferred.",
      "opt_in": true
    },
    "upanayana_nakshatra_match": {
      "verse": "2.26; continuous verse 26",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_upanayana_nakshatra_match_raw",
      "matches": [
        0,
        4,
        6,
        7,
        12,
        13,
        14,
        21,
        22,
        26
      ],
      "activity": "upanayana",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Mauñjī ceremony: three from Hasta, pairs Revatī/Aśvinī, Śravaṇa/Dhaniṣṭhā, Punarvasu/Puṣya and Mṛgaśīrṣa.",
      "opt_in": true
    },
    "upanayana_bright_tithi_match": {
      "verse": "2.26; continuous verse 26",
      "kind": "mask",
      "input": "tithi30",
      "semantic": "dipaka_upanayana_bright_tithi_match_raw",
      "matches": [
        1,
        2,
        4,
        9,
        10,
        11
      ],
      "activity": "upanayana",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Bright fortnight only: 2,3,5,10,11,12. No transfer to dark fortnight. Planet strength, month and lagna conditions not evaluated.",
      "opt_in": true
    },
    "naming_nakshatra_match": {
      "verse": "1.20–1.20-2 commentary",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_naming_nakshatra_match_raw",
      "matches": [
        0,
        3,
        4,
        6,
        7,
        11,
        12,
        13,
        14,
        16,
        20,
        21,
        22,
        23,
        25,
        26
      ],
      "activity": "naming",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "note": "27-sector projection of soft/fixed/moving/quick groups. Explicit source Abhijit omitted from this projection, not silently converted. Planetary angular conditions not evaluated.",
      "opt_in": true
    },
    "house_building_nakshatra_match": {
      "verse": "2.35; continuous verse 35",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_house_building_nakshatra_match_raw",
      "matches": [
        3,
        4,
        7,
        11,
        12,
        14,
        20,
        22,
        23,
        25
      ],
      "activity": "house_building",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Rohiṇī, three Uttarā stars, Mṛgaśīrṣa, Puṣya, Hasta, Svātī, Dhaniṣṭhā, Śatabhiṣaj; raw table only.",
      "opt_in": true
    },
    "house_building_weekday_match": {
      "verse": "2.35; continuous verse 35",
      "kind": "mask",
      "input": "dipaka_vara",
      "semantic": "dipaka_house_building_weekday_match_raw",
      "matches": [
        3,
        4,
        5,
        6
      ],
      "activity": "house_building",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Wednesday through Saturday; requires Dīpaka weekday geometry.",
      "opt_in": true
    },
    "house_building_door_direction": {
      "verse": "2.35; continuous verse 35",
      "kind": "category",
      "input": "solar_rashi",
      "semantic": "dipaka_house_building_door_direction",
      "groups": {
        "east": [
          0,
          7,
          11
        ],
        "south": [
          2,
          5,
          9
        ],
        "west": [
          1,
          6,
          10
        ],
        "north": [
          3,
          4,
          8
        ]
      },
      "activity": "house_building",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Candidate equal-sidereal solar rāśi projection of explicit direction groups in commentary, not a general building-safety rule. Distinct from the later vāstu direction clauses. Does not infer location, actual door or calendar-month suitability.",
      "opt_in": true
    },
    "seed_sowing_nakshatra_match": {
      "verse": "Chapter 2, Bījopti-muhūrta passage immediately before 2.46",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "dipaka_seed_sowing_nakshatra_match_raw",
      "matches": [
        0,
        3,
        4,
        7,
        9,
        11,
        12,
        13,
        14,
        16,
        18,
        20,
        22,
        25,
        26
      ],
      "activity": "seed_sowing",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Raw 27-sector list of the explicitly named stars and four fixed stars; no agricultural prediction.",
      "opt_in": true
    },
    "seed_sowing_serpent_sector": {
      "verse": "Chapter 2, Bījopti-muhūrta passage immediately before 2.46",
      "kind": "relative_cycle_category",
      "input": "sun_moon_relative",
      "semantic": "dipaka_seed_sowing_serpent_sector_27",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "partition": [
        [
          "head",
          3
        ],
        [
          "neck",
          3
        ],
        [
          "belly",
          12
        ],
        [
          "tail",
          4
        ],
        [
          "outside",
          5
        ]
      ],
      "activity": "seed_sowing",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Inclusive counting from solar occupied star as an explicitly declared reconstruction on 27 equal sectors; root/commentary give 3+3+12+4+5=27. Label only, no yield prediction.",
      "opt_in": true
    },
    "seed_sowing_serpent_belly_match": {
      "verse": "Chapter 2, Bījopti-muhūrta passage immediately before 2.46",
      "kind": "relative_cycle_mask",
      "input": "sun_moon_relative",
      "semantic": "dipaka_seed_sowing_serpent_belly_raw",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "matches": [
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        16,
        17
      ],
      "activity": "seed_sowing",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "note": "Raw traditional belly-sector membership, offsets 6..17 inclusive; same explicit solar origin and 27-star reconstruction as serpent sector. No practical agricultural suitability judgment.",
      "opt_in": true
    },
    "hora_lord": {
      "verse": "1.7 commentary; Śrīpati Ratnamālā 3.23 quoted",
      "kind": "dipaka_fixed_hora",
      "semantic": "dipaka_hora_lord",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "order": [
        "sun",
        "venus",
        "mercury",
        "moon",
        "saturn",
        "jupiter",
        "mars"
      ],
      "weekday_start": [
        0,
        3,
        6,
        2,
        5,
        1,
        4
      ],
      "preferred": [
        "moon",
        "mercury",
        "jupiter",
        "venus"
      ],
      "note": "Fixed 2.5 ghaṭikā from shifted weekday commencement; explicit normalized 60-ghaṭikā day, not unequal daylight/night hours. Exactly one-day shifted span required; order is given in Śrīpati quotation. Traditional class only."
    },
    "pancaka_category": {
      "verse": "1.10–1.10-2 commentary",
      "kind": "dipaka_pancaka",
      "semantic": "dipaka_pancaka_category",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "labels": [
        "none",
        "mrtyu",
        "vahni",
        "none",
        "raja",
        "none",
        "chora",
        "none",
        "roga"
      ],
      "activity_remainders": {
        "marriage": 1,
        "house_building": 2,
        "service": 4,
        "travel": 6,
        "vow": 8
      },
      "note": "Completed month tithi count plus one-based lagna ordinal modulo 9; month-start and lagna indexing explicitly caller-declared. Commentary specifies 6 for chora and clear residues 0,3,5,7. Does not import weekday or nakshatra factors."
    },
    "pancaka_activity_exclusion": {
      "verse": "1.10–1.10-2 commentary",
      "kind": "dipaka_pancaka_activity",
      "semantic": "dipaka_pancaka_activity_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "labels": [
        "none",
        "mrtyu",
        "vahni",
        "none",
        "raja",
        "none",
        "chora",
        "none",
        "roga"
      ],
      "activity_remainders": {
        "marriage": 1,
        "house_building": 2,
        "service": 4,
        "travel": 6,
        "vow": 8
      },
      "note": "Independent raw activity predicate; unknown activity unavailable. No aggregate auspiciousness."
    },
    "gandanta_nakshatra_active": {
      "verse": "1.20 commentary",
      "kind": "dipaka_gandanta",
      "semantic": "dipaka_gandanta_nakshatra_active",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "ending_stars": [
        8,
        17,
        26
      ],
      "starting_stars": [
        0,
        9,
        18
      ],
      "note": "Last two ghaṭikās of Āśleṣā/Jyeṣṭhā/Revatī and first two of Maghā/Mūla/Aśvinī. Fixed normalized 60-ghaṭikā day explicitly assumed; exact enclosing transit events required. No angular width substitution. Separate quoted tithi/rashi Gaṇḍānta in 1.20-2 unresolved."
    },
    "well_digging_tithi_core_exclusion": {
      "verse": "2.47 commentary",
      "kind": "mask",
      "semantic": "dipaka_well_digging_tithi_core_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "matches": [
        3,
        7,
        8,
        11,
        13
      ],
      "activity": "well_digging",
      "note": "Raw tithi exclusion: 8,12 and Riktā 4,9,14; unqualified ordinals projected to both pakṣas. Other month/planet/lagna restrictions separate."
    },
    "well_digging_weekday_match": {
      "verse": "2.47 commentary",
      "kind": "mask",
      "semantic": "dipaka_well_digging_weekday_match",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
      "matches": [
        1,
        3,
        4
      ],
      "activity": "well_digging",
      "note": "Monday, Wednesday, Thursday. Requires explicitly supplied shifted weekday events."
    },
    "well_digging_nakshatra_core_match": {
      "verse": "2.47 commentary",
      "kind": "mask",
      "semantic": "dipaka_well_digging_nakshatra_core_match",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        3,
        7,
        11,
        12,
        16,
        20,
        22,
        23,
        25
      ],
      "activity": "well_digging",
      "note": "Unambiguous core: Hasta, four fixed stars, Puṣya, Anurādhā, Dhaniṣṭhā and Śatabhiṣaj. Root repeats Maitra while one commentary reading gives Paitra/Maghā; disputed Maghā omitted. False means not in this core, not complete textual exclusion."
    },
    "tree_planting_nakshatra_match": {
      "verse": "2.48 commentary",
      "kind": "mask",
      "semantic": "dipaka_tree_planting_nakshatra_match",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        3,
        4,
        7,
        11,
        12,
        13,
        15,
        16,
        18,
        20,
        23,
        25,
        26
      ],
      "activity": "tree_planting",
      "note": "Puṣya, four soft, four fixed, Aśvinī, Śatabhiṣaj, Viśākhā, Mūla, Hasta. Raw traditional star membership only."
    },
    "quoted_tadaga_sector": {
      "verse": "2.48.p1; digital supplementary passage attributed to Brahmayāmala",
      "kind": "relative_cycle_category",
      "semantic": "dipaka_quoted_tadaga_sector",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/02/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "sun_moon_relative",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "partition": [
        [
          "east",
          2
        ],
        [
          "southeast",
          2
        ],
        [
          "south",
          2
        ],
        [
          "southwest",
          2
        ],
        [
          "west",
          2
        ],
        [
          "northwest",
          2
        ],
        [
          "north",
          2
        ],
        [
          "northeast",
          2
        ],
        [
          "center",
          5
        ],
        [
          "water_channel",
          6
        ]
      ],
      "activity": "pond_rite",
      "note": "Attributed supplementary quotation, not established Mahādeva root or commentary. Explicit candidate reconstruction: inclusive solar origin, eight directional pairs ordered by the passage's east-first outcome list, then center five and channel six. No water quantity prediction or automatic transfer into the well cakra."
    }
  }
})
const manifest=C.manifest("muhurta-dipaka","dipaka","mahadeva-mohanabodhini",profile,["dipakaVara","natalNakshatra","janmaRashi","ghataVaraPolicy","vedha28","abhijitPolicy","horaPolicy","dipakaPancaka","dipakaGandanta"],"active")
const adapter=require('./dipaka.cjs')
module.exports={profile,manifest,adapter}
