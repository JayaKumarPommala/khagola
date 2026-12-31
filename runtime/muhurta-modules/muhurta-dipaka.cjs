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
      "note": "Umbrella remains pending: complete marriage conditions and exceptions not implemented; see independent raw predicates. Seven individual planet/house raw predicates added under explicit whole-sign projection; complete Lagna, Navamsa, lord, Kartari and cancellations pending."
    },
    "study_rules": {
      "kind": "pending",
      "note": "Umbrella remains pending: Vidyārambha 2.27 and Mauñjī 2.26 partial raw predicates; preceding-day anadhyāya, age/month, lagna/planet strength and full activity suitability remain unevaluated. Archery star restriction added independently; purādinayuta/anadhyāya preceding-day ownership remains unresolved."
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
      "note": "Inclusive count from supplied natal star; zero remainder represents 9. 27 equal sectors explicitly assumed. No outcome prediction. Printed p.17 inspected. Reuse existing modulo-nine relationship; no separate numerical Tara Bala. The ingress-dependent phala chain requires historical event snapshots and is not inferred from today's Tara.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          17
        ],
        "pdf_pages": [
          17
        ],
        "verse": "13 commentary",
        "reading": "Inclusive natal-star count reduced modulo nine; names Janma, Sampat, Vipat, Kshema, Pratyari, Sadhaka, Vadha, Maitra, Atimaitra. Commentary relates Tara effect to Moon, Moon at solar ingress to Sun, and Sun at planetary ingress to other grahas.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Third, fifth, seventh ordinal classes; raw traditional classification, not a suitability judgement. Printed p.17 inspected. Reuse existing modulo-nine relationship; no separate numerical Tara Bala. The ingress-dependent phala chain requires historical event snapshots and is not inferred from today's Tara.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          17
        ],
        "pdf_pages": [
          17
        ],
        "verse": "13 commentary",
        "reading": "Inclusive natal-star count reduced modulo nine; names Janma, Sampat, Vipat, Kshema, Pratyari, Sadhaka, Vadha, Maitra, Atimaitra. Commentary relates Tara effect to Moon, Moon at solar ingress to Sun, and Sun at planetary ingress to other grahas.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Independent raw predicate, Meṣa-first natal rāśi and zero-based target; printed collation pending.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          56
        ],
        "verse": "56",
        "reading": "Printed commentary confirms two consecutive Venus entries, 12 weekday entries, class and star sequences. Existing candidate opt-in policy retained; no automatic activation.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Candidate entire weekday sequence with consecutive Venus entries, printed alignment pending. Explicit candidate selection and Dīpaka shifted weekday required.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          56
        ],
        "verse": "56",
        "reading": "Printed commentary confirms two consecutive Venus entries, 12 weekday entries, class and star sequences. Existing candidate opt-in policy retained; no automatic activation.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "27-star projection; Śravaṇa index 21. Printed collation pending.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          56
        ],
        "verse": "56",
        "reading": "Printed commentary confirms two consecutive Venus entries, 12 weekday entries, class and star sequences. Existing candidate opt-in policy retained; no automatic activation.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Raw core list: Pratipadā, Caturthī, Aṣṭamī, Navamī, Trayodaśī, Caturdaśī, both terminal tithis (full/new moon). Pakṣa-independent for unqualified ordinals. Previous-day anadhyāya conditions and separately quoted list are not inferred. Printed pp.29–30 corroborate the current within-paksha set. Puradinayuta gloss purvatithiyuta does not establish a previous civil-day interval; that temporal condition remains pending.",
      "opt_in": true,
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 27",
        "printed_pages": [
          29,
          30
        ],
        "pdf_pages": [
          29,
          30
        ],
        "reading": "Gloss names Ashtami, Navami, Trayodashi, Chaturdashi, Amavasya, Purnima, Pratipad and Chaturthi; preceding-tithi/Anadhyaya clauses separately stated.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Completed month tithi count plus one-based lagna ordinal modulo 9; month-start and lagna indexing explicitly caller-declared. Commentary specifies 6 for chora and clear residues 0,3,5,7. Does not import weekday or nakshatra factors.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          14
        ],
        "pdf_pages": [
          14
        ],
        "verse": "10",
        "reading": "Explicit commentary residues 0,3,5,7 none and five activity-scoped categories; source does not make a universal score.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
      "note": "Independent raw activity predicate; unknown activity unavailable. No aggregate auspiciousness.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          14
        ],
        "pdf_pages": [
          14
        ],
        "verse": "10",
        "reading": "Explicit commentary residues 0,3,5,7 none and five activity-scoped categories; source does not make a universal score.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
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
    },
    "nakshatra_deity": {
      "verse": "1.4-2 root and Mahādeva gloss",
      "kind": "category",
      "semantic": "dipaka_nakshatra_deity",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "groups": {
        "ashvins": [
          0
        ],
        "yama": [
          1
        ],
        "agni": [
          2
        ],
        "brahma": [
          3
        ],
        "soma": [
          4
        ],
        "shiva": [
          5
        ],
        "aditi": [
          6
        ],
        "brihaspati": [
          7
        ],
        "serpents": [
          8
        ],
        "pitrs": [
          9
        ],
        "bhaga": [
          10
        ],
        "aryaman": [
          11
        ],
        "surya": [
          12
        ],
        "vishvakarman": [
          13
        ],
        "vayu": [
          14
        ],
        "indragni": [
          15
        ],
        "mitra": [
          16
        ],
        "indra": [
          17
        ],
        "nirriti": [
          18
        ],
        "waters": [
          19
        ],
        "vishvedevas": [
          20
        ],
        "vishnu": [
          21
        ],
        "vasus": [
          22
        ],
        "varuna": [
          23
        ],
        "ajaikapad": [
          24
        ],
        "ahirbudhnya": [
          25
        ],
        "pushan": [
          26
        ]
      },
      "note": "Canonical 27-star projection of the 28-name list. The separately named Abhijit deity Vidhi is omitted, never merged into a neighboring sector."
    },
    "weekday_nature": {
      "verse": "1.5 commentary",
      "kind": "category",
      "semantic": "dipaka_weekday_nature",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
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
      "note": "Planetary nature sequence applied to explicitly shifted Dīpaka weekday; no sunrise fallback."
    },
    "vishti_karana_raw": {
      "verse": "1.8 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_vishti_karana_raw",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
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
      "note": "Eight half-tithis explicitly described, zero-based monthly index. No body-part timing or quoted spatial bhadra residence inferred."
    },
    "weekday_star_pair_exclusion": {
      "verse": "1.6 root and commentary",
      "kind": "dipaka_weekday_star_set",
      "semantic": "dipaka_weekday_star_pair_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "by_weekday": [
        [
          1,
          9
        ],
        [
          13,
          15
        ],
        [
          20,
          5
        ],
        [
          22,
          18
        ],
        [
          2,
          23
        ],
        [
          17,
          3
        ],
        [
          19,
          20
        ]
      ],
      "note": "Two-star restriction set per Sunday-first shifted weekday. Saturday follows explicit āṣāḍha pair in the commentary; not the alternative Revatī/Hasta reading. Independent of the damaged three-star series."
    },
    "marriage_moon_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_moon_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_moon",
      "matches": [
        1,
        6,
        8
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "marriage_sun_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_sun_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_sun",
      "matches": [
        1,
        7
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "marriage_mars_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_mars_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_mars",
      "matches": [
        1,
        7,
        8
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "marriage_mercury_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_mercury_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_mercury",
      "matches": [
        7,
        8
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "marriage_jupiter_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_jupiter_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_jupiter",
      "matches": [
        8
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "marriage_venus_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_venus_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_venus",
      "matches": [
        6,
        7,
        8
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "marriage_saturn_house_exclusion": {
      "verse": "1.14–15 root and commentary",
      "kind": "mask",
      "semantic": "dipaka_marriage_saturn_house_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_saturn",
      "matches": [
        1,
        7
      ],
      "activity": "marriage",
      "note": "One-based relative whole-sign house projection, explicitly selected. Raw union of unambiguous clauses for this body only. Moon and Jupiter are not excluded merely by occupying house 7. Does not resolve Lagna lord, nodes, kartari, navamsa, exceptions or full suitability."
    },
    "upanayana_moon_house_exclusion": {
      "verse": "continuous verse 26 gloss",
      "kind": "mask",
      "semantic": "dipaka_upanayana_moon_house_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_moon",
      "matches": [
        1,
        6,
        8
      ],
      "activity": "upanayana",
      "note": "Raw Moon in ascendant, sixth or eighth; derived from explicit lagna/ṣaṣṭha/randhra clauses using separately selected whole-sign projection."
    },
    "upanayana_venus_house_exclusion": {
      "verse": "continuous verse 26 gloss",
      "kind": "mask",
      "semantic": "dipaka_upanayana_venus_house_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_venus",
      "matches": [
        6,
        8,
        12
      ],
      "activity": "upanayana",
      "note": "Venus in sixth/twelfth and general eighth exclusion; separately selected whole-sign interpretation."
    },
    "upanayana_lunar_month_match": {
      "verse": "continuous verse 26 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_upanayana_lunar_month_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "lunar_month_name",
      "matches": [
        10,
        11,
        0,
        1,
        2
      ],
      "activity": "upanayana",
      "note": "Tapas (Māgha) and four following named lunar months through Jyeṣṭha. Explicit month name and month basis required; no mapping from solar rāśi or civil month."
    },
    "well_digging_lunar_month_match": {
      "verse": "continuous verse 47 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_well_digging_lunar_month_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "lunar_month_name",
      "matches": [
        11,
        9,
        1,
        4,
        8
      ],
      "activity": "well_digging",
      "note": "Phālguna, Pauṣa, Vaiśākha, Śrāvaṇa and Mārgaśīrṣa. Explicit named lunar month convention; no solar-month conversion."
    },
    "ear_piercing_lunar_month_core_exclusion": {
      "verse": "continuous verse 24 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_ear_piercing_lunar_month_core_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "lunar_month_name",
      "matches": [
        0,
        9
      ],
      "activity": "ear_piercing",
      "note": "Caitra and Pauṣa exclusion only. Birth month, year, weekday, planets and other conditions separate."
    },
    "ear_piercing_nakshatra_match": {
      "verse": "continuous verse 24 gloss",
      "kind": "mask",
      "semantic": "dipaka_ear_piercing_nakshatra_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        16,
        7,
        4,
        26,
        0,
        21,
        22,
        12,
        13
      ],
      "activity": "ear_piercing",
      "note": "Anurādhā, Puṣya, Mṛgaśīrṣa, the Revatī/Aśvinī pair, Śravaṇa/Dhaniṣṭhā and Hasta/Citrā. Explicit 27-sector projection."
    },
    "annaprashana_nakshatra_core_match": {
      "verse": "continuous verse 23 gloss",
      "kind": "mask",
      "semantic": "dipaka_annaprashana_nakshatra_core_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        3,
        4,
        6,
        7,
        11,
        12,
        13,
        20,
        21,
        22,
        25,
        26
      ],
      "activity": "annaprashana",
      "note": "Revatī, Citrā, quick/fixed groups, Punarvasu, Śravaṇa pair and Mṛgaśīrṣa. Source Abhijit is not included in canonical 27-sector projection."
    },
    "annaprashana_weekday_match": {
      "verse": "continuous verse 23 gloss",
      "kind": "mask",
      "semantic": "dipaka_annaprashana_weekday_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
      "matches": [
        3,
        4,
        5
      ],
      "activity": "annaprashana",
      "note": "Wednesday, Thursday and Friday under explicit Dīpaka weekday."
    },
    "annaprashana_tithi_exclusion": {
      "verse": "continuous verse 23 gloss",
      "kind": "mask",
      "semantic": "dipaka_annaprashana_tithi_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi30",
      "matches": [
        0,
        5,
        7,
        10,
        11,
        15,
        20,
        22,
        25,
        26,
        29
      ],
      "activity": "annaprashana",
      "note": "Nandā, Aṣṭamī, Dvādaśī in both pakṣas and Amāvāsyā only; full Moon not added. Angular monthly tithi predicate, no civil-day ownership inference."
    },
    "vidyarambha_archery_nakshatra_exclusion": {
      "verse": "continuous verse 27 final clause and gloss",
      "kind": "mask",
      "semantic": "dipaka_vidyarambha_archery_nakshatra_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        2,
        4,
        11,
        20,
        25
      ],
      "activity": "archery_study",
      "note": "Mṛgaśīrṣa, Kṛttikā and the three Uttarās; separate from ordinary Vidyārambha. Raw textual restriction, not actual educational outcome."
    },
    "clothing_nakshatra_core_match": {
      "verse": "continuous verse 28 gloss",
      "kind": "mask",
      "semantic": "dipaka_clothing_nakshatra_core_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        12,
        13,
        14,
        15,
        16,
        22,
        26
      ],
      "activity": "new_clothes",
      "note": "Core star set: Revatī, Aśvinī, five from Hasta, Dhaniṣṭhā. Separate additional male-specific clause not aggregated."
    },
    "clothing_weekday_match": {
      "verse": "continuous verse 28 gloss",
      "kind": "mask",
      "semantic": "dipaka_clothing_weekday_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
      "matches": [
        3,
        4,
        5
      ],
      "activity": "new_clothes",
      "note": "Wednesday through Friday, shifted weekday."
    },
    "clothing_rikta_exclusion": {
      "verse": "continuous verse 28 gloss",
      "kind": "mask",
      "semantic": "dipaka_clothing_rikta_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi_class",
      "matches": [
        3
      ],
      "activity": "new_clothes",
      "note": "Riktā tithi-class membership only."
    },
    "choula_nakshatra_core_match": {
      "verse": "1.22 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_choula_nakshatra_core_match",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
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
        23,
        26
      ],
      "activity": "choula",
      "note": "Citrā, Revatī, Mṛgaśīrṣa, quick and moving groups. Abhijit omitted from canonical 27-star projection. Separate natal-day/star exclusion remains unresolved."
    },
    "choula_weekday_exclusion": {
      "verse": "1.22 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_choula_weekday_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
      "matches": [
        0,
        2,
        6
      ],
      "activity": "choula",
      "note": "Sunday, Tuesday, Saturday exclusion under shifted weekday."
    },
    "choula_tithi_core_exclusion": {
      "verse": "1.22 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_choula_tithi_core_exclusion",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "matches": [
        0,
        3,
        5,
        8,
        13,
        14
      ],
      "activity": "choula",
      "note": "Pratipadā, Ṣaṣṭhī, Riktā and both full/new moon; no natal-day rule inferred."
    },
    "jewellery_cakra_planet": {
      "verse": "continuous verse 25 root and gloss",
      "kind": "relative_cycle_category",
      "semantic": "dipaka_jewellery_cakra_planet",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "sun_moon_relative",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "partition": [
        [
          "sun",
          3
        ],
        [
          "mars",
          5
        ],
        [
          "venus",
          3
        ],
        [
          "rahu",
          2
        ],
        [
          "mercury",
          7
        ],
        [
          "saturn",
          2
        ],
        [
          "jupiter",
          1
        ],
        [
          "moon",
          3
        ],
        [
          "ketu",
          1
        ]
      ],
      "activity": "jewellery_rite",
      "note": "Source enumerates 3+5+3+2+7+2+1+3+1=27. Explicit inclusive solar-star origin; labels only. No claim of planet positions or outcome."
    },
    "nakshatra_mandala": {
      "verse": "continuous verse 55 root and gloss",
      "kind": "category",
      "semantic": "dipaka_nakshatra_mandala",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "groups": {
        "fire": [
          1,
          2,
          9,
          10,
          15,
          24,
          26
        ],
        "wind": [
          0,
          4,
          6,
          11,
          12,
          13,
          14
        ],
        "indra": [
          3,
          16,
          17,
          20,
          21,
          22
        ],
        "water": [
          5,
          7,
          8,
          18,
          19,
          23,
          25
        ]
      },
      "note": "Four seven-star source groups including Abhijit in the Indra group. Canonical projection retains 7+7+6+7=27. Classification only; not a disaster forecast."
    },
    "well_cakra_center_match": {
      "verse": "continuous verse 48 root and gloss",
      "kind": "relative_cycle_mask",
      "semantic": "dipaka_well_cakra_center_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "sun_moon_relative",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "matches": [
        0,
        1,
        2
      ],
      "activity": "well_digging",
      "note": "First two groups only from center then Indra/east, three stars per group. Inclusive solar-origin reconstruction; remaining seven directional groups are unresolved. A false result is not a negative overall well judgement."
    },
    "well_cakra_east_match": {
      "verse": "continuous verse 48 root and gloss",
      "kind": "relative_cycle_mask",
      "semantic": "dipaka_well_cakra_east_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "sun_moon_relative",
      "origin": "sun_nakshatra",
      "cycle": 27,
      "matches": [
        3,
        4,
        5
      ],
      "activity": "well_digging",
      "note": "First two groups only from center then Indra/east, three stars per group. Inclusive solar-origin reconstruction; remaining seven directional groups are unresolved. A false result is not a negative overall well judgement."
    },
    "quoted_dipotsava_bridal_return_waiver_factors": {
      "verse": "1.16 commentary; regional custom quotation",
      "kind": "metadata",
      "semantic": "dipaka_quoted_dipotsava_bridal_return_waiver_factors",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "value": [
        "venus_dosha",
        "jupiter_dosha",
        "tara_bala",
        "candra_bala"
      ],
      "note": "Reported exception for a bridal return at Dīpotsava under local custom; quoted evidence only. No automatic cancellation, calendar date inference or broad marriage exception."
    },
    "yoga_initial_window": {
      "verse": "1.11 root and Mahādeva gloss",
      "kind": "named_yoga_window",
      "semantic": "dipaka_named_yoga_window",
      "source": "https://vishvasa.github.io/jyotiSham/observation/history/hindu/prakIrNam/pramANa-sankalanam/laghu_muhurtadipaka-mahadeva/sarva-prastutiH/01/",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "initial_ghati": [
        3,
        0,
        0,
        0,
        0,
        9,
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
      "full_indices": [
        16,
        26
      ],
      "note": "Ganda 6, Shula 5, Vyaghata 9, Atiganda 9, Vishkambha 3, Vajra 3 nāḍīs; first half Parigha and all named Vyatipata/Vaidhriti. Ordinary 27-fold sum and fixed 60-ghaṭikā day explicit reconstruction, supplied exact transit. Not physical declination pāta.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          15
        ],
        "pdf_pages": [
          15
        ],
        "verse": "11",
        "reading": "Six initial durations, half Parigha and named full restrictions. Ordinary-sum convention still reconstruction.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_sun_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_sun_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_sun",
      "matches": [
        3,
        6,
        10,
        11
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "gochara_moon_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_moon_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_moon",
      "matches": [
        1,
        3,
        6,
        7,
        10,
        11
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "gochara_mars_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_mars_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_mars",
      "matches": [
        3,
        6,
        11
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "gochara_mercury_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_mercury_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_mercury",
      "matches": [
        2,
        4,
        6,
        8,
        10,
        11
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "gochara_jupiter_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_jupiter_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_jupiter",
      "matches": [
        2,
        5,
        7,
        9,
        11
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "gochara_venus_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_venus_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_venus",
      "matches": [
        1,
        2,
        3,
        4,
        5,
        8,
        9,
        11,
        12
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "gochara_saturn_raw_match": {
      "verse": "Continuous verse 52 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_gochara_saturn_raw_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_saturn",
      "matches": [
        3,
        6,
        11
      ],
      "note": "Mahādeva explicitly counts from janma rāśi; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate."
    },
    "boat_travel_weekday_match": {
      "verse": "Continuous verse 53 commentary",
      "kind": "mask",
      "semantic": "dipaka_boat_travel_weekday_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
      "matches": [
        0,
        4,
        5
      ],
      "activity": "boat_travel",
      "note": "Sunday, Thursday, Friday according to explicit gloss; traditional raw classification, not maritime safety advice."
    },
    "boat_travel_nakshatra_match": {
      "verse": "Continuous verse 53 commentary",
      "kind": "mask",
      "semantic": "dipaka_boat_travel_nakshatra_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        4,
        6,
        7,
        10,
        12,
        13,
        16,
        19,
        21,
        22,
        24,
        26
      ],
      "activity": "boat_travel",
      "note": "Three Pūrvā stars, Śravaṇa/Dhaniṣṭhā, soft/quick groups, Punarvasu. Canonical 27-star projection excludes Abhijit. No navigation advice."
    },
    "boat_travel_rikta_exclusion": {
      "verse": "Continuous verse 53 commentary",
      "kind": "mask",
      "semantic": "dipaka_boat_travel_rikta_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi_class",
      "matches": [
        3
      ],
      "activity": "boat_travel",
      "note": "Raw Riktā membership only; not actual travel safety."
    },
    "trade_weekday_exclusion": {
      "verse": "Continuous verse 53 commentary",
      "kind": "mask",
      "semantic": "dipaka_trade_weekday_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "dipaka_vara",
      "matches": [
        0,
        2,
        6
      ],
      "activity": "trade",
      "note": "Sunday, Tuesday and Saturday under Dīpaka's shifted weekday; traditional raw classification only."
    },
    "trade_rikta_exclusion": {
      "verse": "Continuous verse 53 commentary",
      "kind": "mask",
      "semantic": "dipaka_trade_rikta_exclusion",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi_class",
      "matches": [
        3
      ],
      "activity": "trade",
      "note": "Raw Riktā classification for the stated trade scope; no financial recommendation."
    },
    "trade_nakshatra_match": {
      "verse": "Continuous verse 53 commentary",
      "kind": "mask",
      "semantic": "dipaka_trade_nakshatra_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        4,
        6,
        7,
        12,
        13,
        14,
        16,
        21,
        22,
        23,
        26
      ],
      "activity": "trade",
      "note": "Soft, moving, quick group union in canonical 27-star projection. Abhijit omitted from projection; no actual trade prediction."
    },
    "ear_ornament_nakshatra_match": {
      "verse": "Continuous verse 24 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_ear_ornament_nakshatra_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        12,
        13,
        14,
        15,
        16,
        22,
        26
      ],
      "activity": "ear_ornament",
      "note": "Root's Dasra/Pūṣan/Vasu identify Aśvinī, Revatī, Dhaniṣṭhā, plus the five beginning Hasta. Gloss explicitly gives Revatī; do not normalize Pūṣan to Puṣya.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          28
        ],
        "pdf_pages": [
          28
        ],
        "verse": "24",
        "reading": "Pūṣan = Revatī; five beginning Hasta.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "clothing_additional_male_nakshatra_match": {
      "verse": "Continuous verse 28 root and gloss",
      "kind": "mask",
      "semantic": "dipaka_clothing_additional_male_nakshatra_match",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        3,
        6,
        7,
        11,
        20,
        25
      ],
      "activity": "new_clothes_male_source_scope",
      "note": "Text's additional male-specific Puṣya/Punarvasu/fixed-star clause. Separate declared historical scope, no sex inference, and no modification to existing general clothing set.",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "printed_pages": [
          30
        ],
        "pdf_pages": [
          30
        ],
        "verse": "28",
        "reading": "Additional Puṣya/Punarvasu/fixed-star clause.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "marriage_human_navamsa_support": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.marriage_human_navamsa_support",
      "kind": "dipaka_geometry_component",
      "component": "human_navamsa",
      "activity": "marriage",
      "verse": "Continuous verse 15",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "dipaka_1937",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 15",
        "printed_pages": [
          19,
          20
        ],
        "pdf_pages": [
          19,
          20
        ],
        "reading": "Gloss explicitly names Mithuna, Kanya, Tula, Dhanu for selected human-sign Navamsa; seventh-position Moon and Jupiter are neutral, other seven grahas adverse. No inference of aspect or total marriage suitability.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Four whole D9 signs explicitly named by the gloss. No claim regarding the separate human D1 sign halves."
    },
    "marriage_rahu_seventh_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.marriage_rahu_seventh_exclusion",
      "kind": "dipaka_geometry_component",
      "component": "node_seventh",
      "body": "rahu",
      "activity": "marriage",
      "verse": "Continuous verse 15",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "dipaka_1937",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 15",
        "printed_pages": [
          19,
          20
        ],
        "pdf_pages": [
          19,
          20
        ],
        "reading": "Gloss explicitly names Mithuna, Kanya, Tula, Dhanu for selected human-sign Navamsa; seventh-position Moon and Jupiter are neutral, other seven grahas adverse. No inference of aspect or total marriage suitability.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected nine-graha interpretation of other seven; whole-sign seventh only."
    },
    "marriage_ketu_seventh_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.marriage_ketu_seventh_exclusion",
      "kind": "dipaka_geometry_component",
      "component": "node_seventh",
      "body": "ketu",
      "activity": "marriage",
      "verse": "Continuous verse 15",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "dipaka_1937",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 15",
        "printed_pages": [
          19,
          20
        ],
        "pdf_pages": [
          19,
          20
        ],
        "reading": "Gloss explicitly names Mithuna, Kanya, Tula, Dhanu for selected human-sign Navamsa; seventh-position Moon and Jupiter are neutral, other seven grahas adverse. No inference of aspect or total marriage suitability.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected nine-graha interpretation of other seven; whole-sign seventh only."
    },
    "upanayana_sun_house_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.upanayana_sun_house_exclusion",
      "kind": "mask",
      "input": "house_sun",
      "matches": [
        1,
        8
      ],
      "activity": "upanayana",
      "verse": "Continuous verse 26",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 26",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          29
        ],
        "reading": "Gloss names Sun Mars Saturn Rahu Moon as adverse Lagna occupancy; avoids all grahas in eighth. Explicit selected whole-sign subset; independent strength and benefic Navamsa not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected classical graha whole-sign restriction from print; does not determine total ritual eligibility or strength."
    },
    "upanayana_mars_house_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.upanayana_mars_house_exclusion",
      "kind": "mask",
      "input": "house_mars",
      "matches": [
        1,
        8
      ],
      "activity": "upanayana",
      "verse": "Continuous verse 26",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 26",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          29
        ],
        "reading": "Gloss names Sun Mars Saturn Rahu Moon as adverse Lagna occupancy; avoids all grahas in eighth. Explicit selected whole-sign subset; independent strength and benefic Navamsa not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected classical graha whole-sign restriction from print; does not determine total ritual eligibility or strength."
    },
    "upanayana_saturn_house_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.upanayana_saturn_house_exclusion",
      "kind": "mask",
      "input": "house_saturn",
      "matches": [
        1,
        8
      ],
      "activity": "upanayana",
      "verse": "Continuous verse 26",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 26",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          29
        ],
        "reading": "Gloss names Sun Mars Saturn Rahu Moon as adverse Lagna occupancy; avoids all grahas in eighth. Explicit selected whole-sign subset; independent strength and benefic Navamsa not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected classical graha whole-sign restriction from print; does not determine total ritual eligibility or strength."
    },
    "upanayana_mercury_house_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.upanayana_mercury_house_exclusion",
      "kind": "mask",
      "input": "house_mercury",
      "matches": [
        8
      ],
      "activity": "upanayana",
      "verse": "Continuous verse 26",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 26",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          29
        ],
        "reading": "Gloss names Sun Mars Saturn Rahu Moon as adverse Lagna occupancy; avoids all grahas in eighth. Explicit selected whole-sign subset; independent strength and benefic Navamsa not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected classical graha whole-sign restriction from print; does not determine total ritual eligibility or strength."
    },
    "upanayana_jupiter_house_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.upanayana_jupiter_house_exclusion",
      "kind": "mask",
      "input": "house_jupiter",
      "matches": [
        8
      ],
      "activity": "upanayana",
      "verse": "Continuous verse 26",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 26",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          29
        ],
        "reading": "Gloss names Sun Mars Saturn Rahu Moon as adverse Lagna occupancy; avoids all grahas in eighth. Explicit selected whole-sign subset; independent strength and benefic Navamsa not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected classical graha whole-sign restriction from print; does not determine total ritual eligibility or strength."
    },
    "upanayana_rahu_house_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.upanayana_rahu_house_exclusion",
      "kind": "dipaka_geometry_component",
      "component": "node_house",
      "body": "rahu",
      "target_houses": [
        1,
        8
      ],
      "activity": "upanayana",
      "verse": "Continuous verse 26",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 26",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          29
        ],
        "reading": "Gloss names Sun Mars Saturn Rahu Moon as adverse Lagna occupancy; avoids all grahas in eighth. Explicit selected whole-sign subset; independent strength and benefic Navamsa not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Rahu explicitly named in Lagna list, and included in all-graha eighth clause under selected scope; explicit node position and whole-sign policy required."
    },
    "annaprashana_solar_dhanu_mina_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.annaprashana_solar_dhanu_mina_exclusion",
      "kind": "mask",
      "input": "solar_rashi",
      "matches": [
        8,
        11
      ],
      "activity": "annaprashana",
      "verse": "Continuous verse 57",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 57",
        "printed_pages": [
          57
        ],
        "pdf_pages": [
          57
        ],
        "reading": "Sun in Dhanu or Mina (or southern course), Jupiter in Simha, or other stated conditions; Annaprashana explicitly named in gloss. These sign restrictions alone do not settle regional exceptions.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected explicit solar sign branch only; no Dakshinayana definition or exception imported."
    },
    "annaprashana_jupiter_leo_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-dipaka.annaprashana_jupiter_leo_exclusion",
      "kind": "dipaka_geometry_component",
      "component": "planet_sign",
      "body": "jupiter",
      "target_signs": [
        4
      ],
      "activity": "annaprashana",
      "verse": "Continuous verse 57",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "printed_passage_checked",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 57",
        "printed_pages": [
          57
        ],
        "pdf_pages": [
          57
        ],
        "reading": "Sun in Dhanu or Mina (or southern course), Jupiter in Simha, or other stated conditions; Annaprashana explicitly named in gloss. These sign restrictions alone do not settle regional exceptions.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Raw Jupiter-in-Leo criterion, no regional or age/motion/combustion exception inferred."
    },
    "travel_nakshatra_core_match": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-dipaka.travel_nakshatra_core_match",
      "verse": "Continuous verse 32",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 32",
        "printed_pages": [
          33,
          34
        ],
        "pdf_pages": [
          33,
          34
        ],
        "reading": "Travel nine named stars; avoid third/fifth/seventh Tara. East: Jyeshtha/Mula and Saturn/Monday; South: six from Shravana and Thursday; West: Pushya/Rohini and Friday/Sunday; North: Uttaraphalguni/Hasta and Wednesday/Tuesday. Rikta and Vishti separately named.",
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
        12,
        16,
        21,
        22,
        26
      ],
      "note": "Nine named stars; Tara and direction restrictions remain separate."
    },
    "travel_direction_weekday_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-dipaka.travel_direction_weekday_exclusion",
      "verse": "Continuous verse 32",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 32",
        "printed_pages": [
          33,
          34
        ],
        "pdf_pages": [
          33,
          34
        ],
        "reading": "Travel nine named stars; avoid third/fifth/seventh Tara. East: Jyeshtha/Mula and Saturn/Monday; South: six from Shravana and Thursday; West: Pushya/Rohini and Friday/Sunday; North: Uttaraphalguni/Hasta and Wednesday/Tuesday. Rikta and Vishti separately named.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "travel_direction_component",
      "component": "direction_weekday",
      "directions": [
        "east",
        "south",
        "west",
        "north"
      ],
      "table": [
        [
          6,
          1
        ],
        [
          4
        ],
        [
          5,
          0
        ],
        [
          3,
          2
        ]
      ],
      "note": "Selected cardinal-direction table, separate weekday and star conditions. Weekday uses existing Dīpaka shifted boundary; explicitly selected source convention."
    },
    "travel_direction_star_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-dipaka.travel_direction_star_exclusion",
      "verse": "Continuous verse 32",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 32",
        "printed_pages": [
          33,
          34
        ],
        "pdf_pages": [
          33,
          34
        ],
        "reading": "Travel nine named stars; avoid third/fifth/seventh Tara. East: Jyeshtha/Mula and Saturn/Monday; South: six from Shravana and Thursday; West: Pushya/Rohini and Friday/Sunday; North: Uttaraphalguni/Hasta and Wednesday/Tuesday. Rikta and Vishti separately named.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "travel_direction_component",
      "component": "direction_star",
      "directions": [
        "east",
        "south",
        "west",
        "north"
      ],
      "table": [
        [
          17,
          18
        ],
        [
          21,
          22,
          23,
          24,
          25,
          26
        ],
        [
          7,
          3
        ],
        [
          11,
          12
        ]
      ],
      "note": "Selected cardinal-direction table, separate weekday and star conditions. Weekday uses existing Dīpaka shifted boundary; explicitly selected source convention."
    },
    "travel_rikta_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-dipaka.travel_rikta_exclusion",
      "verse": "Continuous verse 32",
      "source": "https://sa.wikisource.org/wiki/मुहूर्तदीपकः",
      "source_witness_id": "dipaka_1937",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "dipaka_1937",
        "verse": "Continuous verse 32",
        "printed_pages": [
          33,
          34
        ],
        "pdf_pages": [
          33,
          34
        ],
        "reading": "Travel nine named stars; avoid third/fifth/seventh Tara. East: Jyeshtha/Mula and Saturn/Monday; South: six from Shravana and Thursday; West: Pushya/Rohini and Friday/Sunday; North: Uttaraphalguni/Hasta and Wednesday/Tuesday. Rikta and Vishti separately named.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "tithi15",
      "matches": [
        3,
        8,
        13
      ],
      "note": "Quoted 4/9/14 Rikta travel exclusion in gloss; no complete weekday-tithi interpretation."
    }
  }
})
const manifest=C.manifest("muhurta-dipaka","dipaka","mahadeva-mohanabodhini",profile,["dipakaVara","natalNakshatra","janmaRashi","ghataVaraPolicy","vedha28","abhijitPolicy","horaPolicy","dipakaPancaka","dipakaGandanta","housePolicy","lunarMonth","yogaTransit","dipakaTravelDirection"],"active")
const baseAdapter=require('./dipaka.cjs')
const adapter={...baseAdapter,evaluate(args){if(args.d.kind==='travel_direction_component'){args.out.results[args.key]={...require('./travel-direction.cjs').evaluate(args.c,args.o,args.d),...args.meta};return true}if(args.d.kind==='dipaka_geometry_component'){args.out.results[args.key]={...require('./consolidated-dipaka.cjs').evaluate(args.c,args.o,args.d),...args.meta};return true}return baseAdapter.evaluate(args)}}
module.exports={profile,manifest,adapter}
