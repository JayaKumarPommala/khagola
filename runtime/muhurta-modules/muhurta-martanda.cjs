'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Nārāyaṇa Daivajña",
  "edition": "VedicPupil Sanskrit digital transcription, selected chapters 1–12; printed collation pending",
  "source_tier": "digital_transcription_provisional",
  "sources": [
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-1",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-2",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-9",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-11",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-5",
    "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10"
  ],
  "fields": {
    "nakshatra_nature": {
      "verse": "2.2–3",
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
      "note": "Abhijit is quick in the source's 28-star list; this field projects only the 27 equal sectors. No Abhijit angular interval inferred."
    },
    "weekday_nature": {
      "verse": "2.3",
      "kind": "category",
      "input": "vara",
      "semantic": "weekday_nature",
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
      }
    },
    "vishti_avoidance": {
      "verse": "1.2",
      "kind": "mask",
      "input": "half_tithi",
      "semantic": "vishti_raw_avoidance",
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
      "note": "Conventional movable karaṇa sequence is an explicit angular reconstruction, not supplied in 1.2 itself."
    },
    "activity_nakshatra_match": {
      "verse": "2.2–3",
      "kind": "nature_match",
      "input": "nakshatra",
      "semantic": "activity_nature_nakshatra_match",
      "note": "Matches caller-declared traditional work nature only; not complete activity suitability."
    },
    "cancellation_rules": {
      "kind": "pending",
      "note": "4.23 Moon house clause separately executable under explicit whole-sign policy. Full cancellation rules, strength and other 4.23 clauses remain pending. Independent 4.26 location criteria added; no aggregate cancellation without strength and bhava interpretation."
    },
    "solar_relative_avoidance": {
      "verse": "1.5",
      "kind": "solar_relative",
      "semantic": "martanda_solar_relative_27_raw_avoidance",
      "input": "sun_moon_nakshatra",
      "matches": [
        4,
        6,
        7,
        9,
        13,
        14,
        17,
        18,
        20,
        21,
        22,
        23,
        24
      ],
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-1",
      "note": "Inclusive count from solar nakshatra; ordinals 5,7,8,10,14,15,18,19,21–25. 27 equal-sector reconstruction; 28-star alternative not inferred. Raw exclusion for auspicious actions, not an overall suitability judgement."
    },
    "yoga_initial_ghati": {
      "verse": "1.3; 1.2 Parigha",
      "kind": "named_yoga_window",
      "semantic": "martanda_named_yoga_window",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-1",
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
        9,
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
      "note": "Root order Vishkambha, Vyaghata, Shula, Vajra, Ganda, Atiganda with counts 3,9,5,9,6,6. First half Parigha in 1.2. Fixed normalized nāḍī interpretation and ordinary 27 sum explicitly selected. Physical Vyatipata/Vaidhriti not equated to named sectors."
    },
    "day_night_muhurta": {
      "verse": "2.4",
      "kind": "martanda_day_night",
      "semantic": "martanda_physical_day_night_muhurta_deity",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-2",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "day": [
        "shiva",
        "serpents",
        "mitra",
        "pitrs",
        "vasus",
        "waters",
        "vishvedevas",
        "abhijit",
        "brahma",
        "indra",
        "indragni",
        "nirriti",
        "varuna",
        "aryaman",
        "bhaga"
      ],
      "night": [
        "shiva",
        "ajaikapad",
        "ahirbudhnya",
        "pushan",
        "ashvins",
        "yama",
        "agni",
        "brahma",
        "soma",
        "aditi",
        "brihaspati",
        "vishnu",
        "surya",
        "tvashtri",
        "vayu"
      ],
      "note": "The text gives fifteen fractions each of day and night and a deity sequence. Explicit proportional division of supplied exact physical sunrise/sunset/next sunrise; no Dīpaka shifted weekday involved. Deity labels normalized from the Sanskrit; Abhijit here is a daytime muhūrta, not the angular overlay. No claim of universal suitability or printed collation."
    },
    "nakshatra_deity": {
      "verse": "2.1",
      "kind": "category",
      "input": "nakshatra",
      "semantic": "nakshatra_deity_27_projection",
      "groups": {
        "Dasra": [
          0
        ],
        "Yama": [
          1
        ],
        "Agni": [
          2
        ],
        "Ka": [
          3
        ],
        "Indu": [
          4
        ],
        "Giriśa": [
          5
        ],
        "Aditi": [
          6
        ],
        "Aṅgiras": [
          7
        ],
        "Sarpa": [
          8
        ],
        "Kavyabhuj": [
          9
        ],
        "Bhaga": [
          10
        ],
        "Aryaman": [
          11
        ],
        "Ravi": [
          12
        ],
        "Tvaṣṭṛ": [
          13
        ],
        "Samīra": [
          14
        ],
        "Indrāgnī": [
          15
        ],
        "Mitra": [
          16
        ],
        "Indra": [
          17
        ],
        "Nirṛti": [
          18
        ],
        "Nīra": [
          19
        ],
        "Viśve": [
          20
        ],
        "Vaikuṇṭha": [
          21
        ],
        "Vasu": [
          22
        ],
        "Pāśin": [
          23
        ],
        "Ajaikacaraṇa": [
          24
        ],
        "Ahirbudhnya": [
          25
        ],
        "Pūṣan": [
          26
        ]
      },
      "note": "Source includes Abhijit (Vidhi) after Uttarāṣāḍhā; this is a 27-sector projection and does not invent Abhijit bounds."
    },
    "vedic_study_core_tithi": {
      "verse": "9.1, 9.3",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "vedic_study_core_tithi_raw_exclusion",
      "matches": [
        0,
        7,
        13,
        14
      ],
      "activity": "vedic_study",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-9",
      "note": "Core pakṣa ordinals 1, 8, 14, 15 only; raw instant membership, not whole-day anadhyāya. Month-dependent additions, ingress, adjacent-day sunset/sunrise rules and exceptions unevaluated."
    },
    "naming_tithi_exclusion": {
      "verse": "3.5",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "martanda_naming_tithi_raw_exclusion",
      "matches": [
        3,
        7,
        8,
        13
      ],
      "activity": "naming",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "note": "Rikta and Ashtami; raw historical rite classification."
    },
    "naming_weekday_exclusion": {
      "verse": "3.5",
      "kind": "mask",
      "input": "vara",
      "semantic": "martanda_naming_weekday_raw_exclusion",
      "matches": [
        2,
        6
      ],
      "activity": "naming",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "note": "Tuesday and Saturday; raw condition."
    },
    "cradle_nakshatra_match": {
      "verse": "3.6",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_cradle_nakshatra_raw_match",
      "matches": [
        0,
        3,
        4,
        7,
        11,
        12,
        13,
        16,
        20,
        25,
        26
      ],
      "activity": "cradle_rite",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "note": "Fixed, soft, quick; 27-sector projection omits Abhijit. Alternative day-12 route not evaluated."
    },
    "ear_rite_weekday_exclusion": {
      "verse": "3.7",
      "kind": "mask",
      "input": "vara",
      "semantic": "martanda_ear_rite_weekday_raw_exclusion",
      "matches": [
        0,
        2,
        6
      ],
      "activity": "ear_rite",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "note": "Sun, Mars, Saturn weekdays; historical rite only."
    },
    "ploughing_tithi_match": {
      "verse": "8.5",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "martanda_ploughing_tithi_raw_match",
      "matches": [
        0,
        2,
        4,
        6,
        10,
        12,
        14
      ],
      "activity": "ploughing",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
      "note": "Odd one-based ordinals excluding ninth; other conditions pending."
    },
    "ploughing_weekday_exclusion": {
      "verse": "8.5",
      "kind": "mask",
      "input": "vara",
      "semantic": "martanda_ploughing_weekday_raw_exclusion",
      "matches": [
        2,
        3,
        6
      ],
      "activity": "ploughing",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
      "note": "Mars, Mercury and Saturn weekdays."
    },
    "dancing_nakshatra_match": {
      "verse": "8.7",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_dancing_nakshatra_raw_match",
      "matches": [
        7,
        11,
        12,
        16,
        17,
        20,
        22,
        23,
        25,
        26
      ],
      "activity": "dancing",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
      "note": "Anuradha, Hasta, Revati, Dhanishtha, three Uttaras, Pushya, Shatabhisha, Jyeshtha."
    },
    "dark_terminal_tithi_exclusion": {
      "kind": "mask",
      "input": "tithi30",
      "matches": [
        0,
        27,
        28,
        29
      ],
      "verse": "Tyajya 1 commentary (digital 1.2)",
      "semantic": "martanda_dark_terminal_tithi_core",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-1",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Tyajya 1 (digital 1.2), commentary",
        "printed_pages": [
          2,
          3
        ],
        "pdf_pages": [
          8,
          9
        ],
        "reading": "kṛṣṇatrayodaśyādi-pratipadantaṃ: from dark Trayodashi through the following Pratipad; distinct rejected alternative begins Dvadashi.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "Promoted from pending only as the instantaneous tithi-level reading of the explicit commentary range. Bright Pratipada is included; dark Dvadashi is not. No civil-day ownership inferred."
    },
    "travel_nakshatra_match": {
      "verse": "7.1",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_travel_nakshatra_raw_match",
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
      "activity": "travel",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "note": "Nine named 27-sector identities: Shravana/Dhanishtha, Revati/Ashvini, Punarvasu/Pushya, Mrigashirsha, Anuradha, Hasta. Natal-star and other exclusions separate."
    },
    "travel_nakshatra_exclusion": {
      "verse": "7.1",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_travel_nakshatra_raw_exclusion",
      "matches": [
        1,
        2,
        5,
        8,
        9,
        13,
        14,
        15,
        24
      ],
      "activity": "travel",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "note": "Nine named identities; birth-star exclusion and cancellations unevaluated."
    },
    "travel_tithi_core_exclusion": {
      "verse": "7.1",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "martanda_travel_tithi_core_raw_exclusion",
      "matches": [
        3,
        5,
        7,
        8,
        11,
        13
      ],
      "activity": "travel",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "note": "Core Rikta plus sixth/eighth/twelfth only; parva and bright Pratipada separately documented. No paksha-specific inference beyond this raw subset."
    },
    "travel_bright_pratipada_exclusion": {
      "verse": "7.1",
      "kind": "mask",
      "input": "tithi30",
      "semantic": "martanda_travel_bright_pratipada_raw_exclusion",
      "matches": [
        0
      ],
      "activity": "travel",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "note": "Śukla Pratipadā only; dark Pratipadā is not this rule."
    },
    "travel_any_direction_exception_star": {
      "verse": "7.3",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_travel_any_direction_exception_star_raw",
      "matches": [
        0,
        7,
        12,
        16
      ],
      "activity": "travel",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "note": "Ashvini, Pushya, Hasta, Anuradha named for necessary journey; does not automatically cancel any exclusion."
    },
    "coronation_weekday_exclusion": {
      "verse": "8.1",
      "kind": "mask",
      "input": "vara",
      "semantic": "martanda_coronation_weekday_raw_exclusion",
      "matches": [
        2
      ],
      "activity": "coronation",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
      "note": "Tuesday exclusion only; other conditions pending."
    },
    "new_clothes_weekday_match": {
      "verse": "8.2",
      "kind": "mask",
      "input": "vara",
      "semantic": "martanda_new_clothes_weekday_raw_match",
      "matches": [
        3,
        4,
        5
      ],
      "activity": "new_clothes",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
      "note": "Wednesday, Thursday, Friday; raw traditional activity classification."
    },
    "new_clothes_nakshatra_match": {
      "verse": "8.2",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_new_clothes_nakshatra_raw_match",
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
      "activity": "new_clothes",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-8",
      "note": "27-sector list; fixed stars plus Dhanishtha, Punarvasu, five from Hasta, Pushya, Ashvini and Revati."
    },
    "nakshatra_gana": {
      "verse": "4.5",
      "kind": "category",
      "input": "nakshatra",
      "semantic": "martanda_nakshatra_gana_label",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "groups": {
        "manushya": [
          1,
          3,
          5,
          10,
          11,
          19,
          20,
          24,
          25
        ],
        "deva": [
          0,
          4,
          6,
          7,
          12,
          14,
          16,
          21,
          26
        ],
        "rakshasa": [
          2,
          8,
          9,
          13,
          15,
          17,
          18,
          22,
          23
        ]
      },
      "note": "Textual labels only; no compatibility, personal traits or outcome inferred."
    },
    "nakshatra_nadi": {
      "verse": "4.7–8",
      "kind": "category",
      "input": "nakshatra",
      "semantic": "martanda_nakshatra_nadi_label",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "groups": {
        "first": [
          0,
          5,
          6,
          11,
          12,
          17,
          18,
          23,
          24
        ],
        "middle": [
          1,
          4,
          7,
          10,
          13,
          16,
          19,
          22,
          25
        ],
        "third": [
          2,
          3,
          8,
          9,
          14,
          15,
          20,
          21,
          26
        ]
      },
      "note": "Three nine-star partitions. Historical label, not a medical or marriage judgement."
    },
    "marriage_nakshatra_match": {
      "verse": "4.14",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_marriage_nakshatra_raw_match",
      "activity": "marriage",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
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
      "note": "Eleven listed star identities; exclusions, vedha and cancellation are separate."
    },
    "marriage_solar_relative_exclusion": {
      "verse": "4.17",
      "kind": "solar_relative",
      "input": "sun_moon_nakshatra",
      "semantic": "martanda_marriage_solar_relative_raw_exclusion",
      "activity": "marriage",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "matches": [
        13
      ],
      "note": "Fourteenth star counted inclusively from solar star, in 27-sector projection."
    },
    "nakshatra_visha_interval": {
      "verse": "4.22–23",
      "kind": "martanda_visha_interval",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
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
      "note": "Caller supplies actual nakshatra transit [start,end), frame, index, source, same time axis. Onset k/60 and duration 4/60 of transit. Raw timing only; cancellation not computed; exact supplied event times, not inferred angular fraction."
    },
    "lunation_ingress_classification": {
      "verse": "11.2",
      "kind": "martanda_lunation",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-11",
      "note": "Amanta lunation with 0/1/2 ingresses: adhika/ordinary/two_ingress (textual kshaya classification). Require attested complete ordered event list, half-open boundary convention declared. Does not assign month names or decide optional rites."
    },
    "house_building_nakshatra_match": {
      "verse": "6.5",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_house_building_star_raw",
      "matches": [
        3,
        4,
        7,
        11,
        12,
        13,
        14,
        16,
        20,
        22,
        23,
        25,
        26
      ],
      "activity": "house_building",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Soft and fixed groups plus Svati, Shatabhisha, Hasta, Pushya and Dhanishtha; equal 27-sector projection."
    },
    "house_pillar_rikta_exclusion": {
      "verse": "6.6",
      "kind": "mask",
      "input": "tithi15",
      "semantic": "martanda_pillar_rikta_raw",
      "matches": [
        3,
        8,
        13
      ],
      "activity": "pillar_raising",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Raw tithi condition; does not assign a sunrise day."
    },
    "house_pillar_weekday_exclusion": {
      "verse": "6.6",
      "kind": "mask",
      "input": "vara",
      "semantic": "martanda_pillar_weekday_raw",
      "matches": [
        0,
        2
      ],
      "activity": "pillar_raising",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Sunday and Tuesday only; source navamsha restrictions are separate."
    },
    "house_building_solar_relative_exclusion": {
      "verse": "6.6",
      "kind": "solar_relative",
      "input": "sun_moon_nakshatra",
      "semantic": "martanda_house_building_solar_relative_exclusion",
      "activity": "house_building",
      "matches": [
        3,
        4,
        5,
        6,
        14,
        15,
        16,
        17,
        22,
        23,
        24,
        25,
        26
      ],
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Raw inclusive count converted to zero-based relative offsets in a 27-sector projection. Preserve 6.6 and 6.20 separately; no effective combination inferred."
    },
    "house_entry_solar_relative_exclusion": {
      "verse": "6.6",
      "kind": "solar_relative",
      "input": "sun_moon_nakshatra",
      "semantic": "martanda_house_entry_solar_relative_exclusion",
      "activity": "house_entry",
      "matches": [
        3,
        4,
        5,
        6,
        14,
        15,
        16,
        17,
        22,
        23,
        24,
        25,
        26
      ],
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Raw inclusive count converted to zero-based relative offsets in a 27-sector projection. Preserve 6.6 and 6.20 separately; no effective combination inferred."
    },
    "house_entry_additional_solar_relative_exclusion": {
      "verse": "6.20",
      "kind": "solar_relative",
      "input": "sun_moon_nakshatra",
      "semantic": "martanda_house_entry_additional_solar_relative_exclusion",
      "activity": "house_entry",
      "matches": [
        0,
        1,
        2,
        3,
        4,
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        20
      ],
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Raw inclusive count converted to zero-based relative offsets in a 27-sector projection. Preserve 6.6 and 6.20 separately; no effective combination inferred."
    },
    "sacred_fire_nakshatra_match": {
      "verse": "5.1",
      "kind": "mask",
      "input": "nakshatra",
      "semantic": "martanda_sacred_fire_star_raw",
      "matches": [
        2,
        3,
        4,
        7,
        11,
        15,
        17,
        20,
        25,
        26
      ],
      "activity": "sacred_fire",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-5",
      "note": "Only the named star list, including fixed group, in 27-sector projection. Digital witness flags uncertainty in full verse; no planetary or lagna eligibility inferred."
    },
    "house_kakini": {
      "verse": "6.2",
      "kind": "martanda_house_math",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "For explicitly supplied one-based letter-group ordinals A,B (1..8), raw remainders (2A+B) mod 8 and (2B+A) mod 8. No name-to-group inference or wealth prediction."
    },
    "house_area_residues": {
      "verse": "6.7, 6.10",
      "kind": "martanda_house_math",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Positive integer length and breadth in the same caller-declared traditional counting unit. A=length*breadth; raw aya=A mod 8; house-star remainder=(8A) mod 27. Zero residue ownership unresolved: return both candidate vyaya values if needed."
    },
    "house_star_sign": {
      "verse": "6.11",
      "kind": "martanda_house_math",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Explicit house-star ordinal 1..27, not current lunar star. Widths [3,2,2,2] repeated three times, sign index Meṣa=0."
    },
    "house_hall_code": {
      "verse": "6.11",
      "kind": "martanda_house_math",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Exactly four Boolean hall indicators in source order from house front. Code=1+Σ 2^i h_i; 16 possibilities. No compass orientation inferred."
    },
    "house_name_remainder": {
      "verse": "6.12",
      "kind": "martanda_house_math",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-6",
      "note": "Explicit area count, vyaya count and name syllable count; raw remainder mod 3. Syllable lookup and zero-class naming not inferred."
    },
    "tara_ordinal": {
      "verse": "10.1",
      "kind": "relative_cycle_category",
      "input": "natal_moon_relative",
      "semantic": "martanda_tara_ordinal_1_to_9",
      "origin": "natal_nakshatra",
      "cycle": 9,
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "note": "Inclusive natal-star count, reduction by nine; source names remainders 3, 7, 5. One-based ordinal 9 represents remainder 0. Explicit 27-sector projection. No transit-result prediction."
    },
    "tara_raw_exclusion": {
      "verse": "10.1",
      "kind": "relative_cycle_mask",
      "input": "natal_moon_relative",
      "semantic": "martanda_tara_raw_exclusion",
      "origin": "natal_nakshatra",
      "cycle": 9,
      "matches": [
        2,
        4,
        6
      ],
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "note": "Inclusive natal-star count, reduction by nine; source names remainders 3, 7, 5. One-based ordinal 9 represents remainder 0. Explicit 27-sector projection. No transit-result prediction."
    },
    "visha_moon_house_waiver_match": {
      "verse": "4.23",
      "kind": "mask",
      "input": "house_moon",
      "semantic": "martanda_visha_moon_house_waiver_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "matches": [
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "opt_in": true,
      "note": "One independently evaluated cancellation criterion: Moon in trine (5/9), setting (7), sky (10), or fourth house (4). Explicit whole-sign reconstruction. Does not itself cancel an active restriction; other clauses, strength and bhava conventions unresolved. False does not mean cancellation is impossible."
    },
    "gochara_sun_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_sun_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_sun",
      "matches": [
        3,
        6,
        10,
        11
      ],
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_moon_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_moon_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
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
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_mars_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_mars_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_mars",
      "matches": [
        3,
        6,
        10,
        11
      ],
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_mercury_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_mercury_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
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
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_jupiter_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_jupiter_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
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
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_venus_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_venus_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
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
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_saturn_raw_match": {
      "verse": "10.1 root",
      "kind": "mask",
      "semantic": "martanda_gochara_saturn_raw_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "natal_house_saturn",
      "matches": [
        3,
        6,
        10,
        11
      ],
      "note": "Nārāyaṇa counts from birth Moon sign; one-based relative sign, independently sourced natal classification required. Raw sign membership only, not effective outcome; vedha and special clauses separate.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_moon_bright_additional_match": {
      "verse": "10.1 root",
      "kind": "conjunction_mask",
      "semantic": "martanda_gochara_moon_bright_additional_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "factors": {
        "natal_house_moon": [
          2,
          5,
          9
        ],
        "tithi30": [
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12,
          13,
          14
        ]
      },
      "note": "Additional Moon sign matches in bright fortnight only; separate from baseline Moon table and vedha."
    },
    "gochara_sun_vedha_raw": {
      "verse": "10.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_sun_vedha_raw",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "body": "sun",
      "pairs": [
        [
          6,
          12
        ],
        [
          10,
          4
        ],
        [
          5,
          11
        ],
        [
          3,
          9
        ]
      ],
      "exempt": [
        "saturn"
      ],
      "note": "Mutual pairs read from digital root and its translation; Saturn exemption. Caller chooses regional reference and seven-classical-body scope. Does not establish all-body vedha or reverse a transit prediction. Sign-based, not a nakshatra graph. False means no matching listed pair within the selected seven-body scope, not a full judgment. The region choice changes blocker origin only. Seven-body scope is a declared subset, not a textual claim that nodes are excluded.",
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "regional_reference_evidence": {
        "verse": "10.3",
        "both_from_natal": "Elsewhere; both counted from birth sign",
        "blocker_from_target": "Himalaya–Vindhya region; blocker counted from the target planet's sign",
        "qualification": "Caller selects convention; no inference from modern location."
      },
      "pair_evidence": [
        {
          "pair": [
            6,
            12
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            10,
            4
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            5,
            11
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            3,
            9
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        }
      ],
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_moon_vedha_raw": {
      "verse": "10.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_moon_vedha_raw",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "body": "moon",
      "pairs": [
        [
          3,
          9
        ],
        [
          1,
          5
        ],
        [
          10,
          4
        ],
        [
          8,
          11
        ],
        [
          2,
          7
        ],
        [
          6,
          12
        ]
      ],
      "exempt": [
        "mercury"
      ],
      "note": "Mutual pairs from digital root and translation; Mercury exemption. Explicit regional reference, seven-body scope. Other planets' pair readings pending. Sign-based, not a nakshatra graph. False means no matching listed pair within the selected seven-body scope, not a full judgment. The region choice changes blocker origin only. Seven-body scope is a declared subset, not a textual claim that nodes are excluded.",
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "regional_reference_evidence": {
        "verse": "10.3",
        "both_from_natal": "Elsewhere; both counted from birth sign",
        "blocker_from_target": "Himalaya–Vindhya region; blocker counted from the target planet's sign",
        "qualification": "Caller selects convention; no inference from modern location."
      },
      "pair_evidence": [
        {
          "pair": [
            3,
            9
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            1,
            5
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            10,
            4
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            8,
            11
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            2,
            7
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        },
        {
          "pair": [
            6,
            12
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Mutual sign-house pair in digital Sanskrit and its accompanying translation; printed commentary not collated."
        }
      ],
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "sankranti_window_side": {
      "verse": "11.1",
      "kind": "category",
      "semantic": "martanda_sankranti_window_side",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-11",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "martanda_ingress_sign",
      "groups": {
        "after": [
          2,
          5,
          8,
          9,
          11
        ],
        "before": [
          1,
          3,
          4,
          7,
          10
        ],
        "both": [
          0,
          6
        ]
      },
      "note": "Entered sign, not current Sun sign; rule-side classification from digital root. Source 11.1. Exact attested event and zero supplied error bound required. Fixed elapsed nadi duration is measured from the ingress boundary, not a proportional daylight interval; no solar position or event inferred."
    },
    "sankranti_preferred_part": {
      "verse": "11.1",
      "kind": "category",
      "semantic": "martanda_sankranti_preferred_part",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-11",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "martanda_ingress_sign",
      "groups": {
        "night": [
          0,
          1,
          3,
          9,
          11
        ],
        "day": [
          2,
          4,
          5,
          6,
          7,
          8,
          10
        ]
      },
      "note": "Preferred part of physical day for ingress event, not the current part; historical label only. Source 11.1. Exact attested event and zero supplied error bound required. Fixed elapsed nadi duration is measured from the ingress boundary, not a proportional daylight interval; no solar position or event inferred."
    },
    "sankranti_single_side_window": {
      "verse": "11.1",
      "kind": "martanda_ingress_window",
      "semantic": "martanda_sankranti_single_side_window",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-11",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "side_by_sign": [
        "both",
        "before",
        "after",
        "before",
        "before",
        "after",
        "both",
        "before",
        "after",
        "after",
        "before",
        "after"
      ],
      "duration_by_sign": [
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        30,
        40,
        30,
        30
      ],
      "note": "Fixed 30/60 day on one specified side; Capricorn 40/60. Both-side Aries/Libra allocation unresolved and deliberately unavailable. Exact caller-supplied event; no invented ingress. Source 11.1. Exact attested event and zero supplied error bound required. Fixed elapsed nadi duration is measured from the ingress boundary, not a proportional daylight interval; no solar position or event inferred."
    },
    "marriage_moon_house_core_exclusion": {
      "verse": "4.24",
      "kind": "mask",
      "semantic": "martanda_marriage_moon_house_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_moon",
      "matches": [
        1,
        6,
        7,
        12
      ],
      "activity": "marriage",
      "note": "Unambiguous body-specific and all-body seventh clauses only; explicit relative whole-sign projection. Other malefic/benefic clauses and exceptions not collapsed into this predicate. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_venus_house_core_exclusion": {
      "verse": "4.24",
      "kind": "mask",
      "semantic": "martanda_marriage_venus_house_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_venus",
      "matches": [
        3,
        6,
        7
      ],
      "activity": "marriage",
      "note": "Unambiguous body-specific and all-body seventh clauses only; explicit relative whole-sign projection. Other malefic/benefic clauses and exceptions not collapsed into this predicate. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_mercury_house_core_exclusion": {
      "verse": "4.24",
      "kind": "mask",
      "semantic": "martanda_marriage_mercury_house_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_mercury",
      "matches": [
        7,
        10
      ],
      "activity": "marriage",
      "note": "Unambiguous body-specific and all-body seventh clauses only; explicit relative whole-sign projection. Other malefic/benefic clauses and exceptions not collapsed into this predicate. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_mars_house_core_exclusion": {
      "verse": "4.24",
      "kind": "mask",
      "semantic": "martanda_marriage_mars_house_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_mars",
      "matches": [
        7,
        8
      ],
      "activity": "marriage",
      "note": "Unambiguous body-specific and all-body seventh clauses only; explicit relative whole-sign projection. Other malefic/benefic clauses and exceptions not collapsed into this predicate. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_mercury_waiver_house_match": {
      "verse": "4.26",
      "kind": "mask",
      "semantic": "martanda_marriage_mercury_waiver_house_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_mercury",
      "matches": [
        1,
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "textual_waiver_count": 100,
      "note": "Kendra/trikona location criterion only; textual count 100 recorded as source metadata, not added as a score. Weakness and bhava geometry clauses unresolved; no automatic cancellation. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_venus_waiver_house_match": {
      "verse": "4.26",
      "kind": "mask",
      "semantic": "martanda_marriage_venus_waiver_house_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_venus",
      "matches": [
        1,
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "textual_waiver_count": 200,
      "note": "Kendra/trikona location criterion only; textual count 200 recorded as source metadata, not added as a score. Weakness and bhava geometry clauses unresolved; no automatic cancellation. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_jupiter_waiver_house_match": {
      "verse": "4.26",
      "kind": "mask",
      "semantic": "martanda_marriage_jupiter_waiver_house_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_jupiter",
      "matches": [
        1,
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "textual_waiver_count": 100000,
      "note": "Kendra/trikona location criterion only; textual count 100000 recorded as source metadata, not added as a score. Weakness and bhava geometry clauses unresolved; no automatic cancellation. Reference is current Lagna longitude with declared compatible frame/source; never natal rāśi. Independent raw criterion only.",
      "reference_basis": "current_ascendant_not_natal"
    },
    "marriage_mrityuda_weekday_star": {
      "verse": "4.21",
      "kind": "weekday_star_set",
      "semantic": "martanda_marriage_mrityuda_weekday_star",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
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
      "activity": "marriage",
      "note": "Seven weekday–star pairs, normalized from the digital root's deity/number terms using its translation; provisional. Enclosing sunrise convention, not Dīpaka's shifted weekday. Raw traditional label only. Distinct from Mālā Amṛtasiddhi. Each pair is tied to the corresponding term in the final compound of 4.21.",
      "pair_evidence": [
        {
          "weekday": "Sunday",
          "index": 16,
          "name": "Anuradha",
          "token": "anu",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        },
        {
          "weekday": "Monday",
          "index": 20,
          "name": "Uttara Ashadha",
          "token": "vishva",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        },
        {
          "weekday": "Tuesday",
          "index": 23,
          "name": "Shatabhisha",
          "token": "pashi",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        },
        {
          "weekday": "Wednesday",
          "index": 0,
          "name": "Ashvini",
          "token": "yamala",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        },
        {
          "weekday": "Thursday",
          "index": 4,
          "name": "Mrigashirsha",
          "token": "indu",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        },
        {
          "weekday": "Friday",
          "index": 8,
          "name": "Ashlesha",
          "token": "ahi",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        },
        {
          "weekday": "Saturday",
          "index": 12,
          "name": "Hasta",
          "token": "arka",
          "verse": "4.21",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
          "source_tier": "digital_transcription_provisional",
          "reading": "Normalized from digital root and accompanying translation; printed witness pending."
        }
      ]
    },
    "gochara_mars_vedha_raw": {
      "verse": "10.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_mars_vedha_raw",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "body": "mars",
      "pairs": [
        [
          3,
          12
        ],
        [
          11,
          5
        ],
        [
          6,
          9
        ]
      ],
      "exempt": [],
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "pair_evidence": [
        {
          "pair": [
            3,
            12
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Malefic planets other than Sun; normalized root and accompanying translation."
        },
        {
          "pair": [
            11,
            5
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Malefic planets other than Sun; normalized root and accompanying translation."
        },
        {
          "pair": [
            6,
            9
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Malefic planets other than Sun; normalized root and accompanying translation."
        }
      ],
      "note": "Mutual listed pairs only. Both explicit 10.3 regional counting policies and seven-body scope retained. No pair assigned to favorable tenth position by inference; missing correspondence is not evidence of full unblocked transit.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "gochara_saturn_vedha_raw": {
      "verse": "10.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_saturn_vedha_raw",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "body": "saturn",
      "pairs": [
        [
          3,
          12
        ],
        [
          11,
          5
        ],
        [
          6,
          9
        ]
      ],
      "exempt": [
        "sun"
      ],
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "pair_evidence": [
        {
          "pair": [
            3,
            12
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Malefic planets other than Sun; normalized root and accompanying translation."
        },
        {
          "pair": [
            11,
            5
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Malefic planets other than Sun; normalized root and accompanying translation."
        },
        {
          "pair": [
            6,
            9
          ],
          "verse": "10.2",
          "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-10",
          "source_tier": "digital_transcription_provisional",
          "reading": "Malefic planets other than Sun; normalized root and accompanying translation."
        }
      ],
      "note": "Mutual listed pairs only. Both explicit 10.3 regional counting policies and seven-body scope retained. No pair assigned to favorable tenth position by inference; missing correspondence is not evidence of full unblocked transit.",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          152,
          153,
          154,
          155
        ],
        "pdf_pages": [
          158,
          159,
          160,
          161
        ],
        "verse": "Gocara prakaraṇa (numbering varies), vv.1–3 and printed Vedha-koṣṭaka",
        "reading": "Explicit regional counting, Sun/Saturn and Moon/Mercury exemptions; commentary states reversed indications and gives positive and adverse Sun example.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      }
    },
    "general_moon_house_core_exclusion": {
      "verse": "3.2",
      "kind": "mask",
      "semantic": "martanda_general_moon_house_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "source_based_reconstruction",
      "opt_in": true,
      "input": "house_moon",
      "matches": [
        1,
        6,
        8,
        12
      ],
      "note": "General raw Moon-in-house rule from current Lagna; activity-specific exceptions separate. Explicit whole-sign projection."
    },
    "ear_rite_nakshatra_core_match": {
      "verse": "3.7",
      "kind": "mask",
      "semantic": "martanda_ear_rite_nakshatra_core_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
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
        16,
        20,
        21,
        22,
        25,
        26
      ],
      "activity": "ear_rite",
      "note": "Four nature groups with Svati/Shatabhisha excluded; canonical 27-star projection omits Abhijit."
    },
    "ear_rite_lunar_month_match": {
      "verse": "3.7",
      "kind": "mask",
      "semantic": "martanda_ear_rite_lunar_month_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "lunar_month_name",
      "matches": [
        0,
        7,
        9,
        11
      ],
      "activity": "ear_rite",
      "note": "Explicit Chaitra, Kartika, Pausha, Phalguna; caller-declared named lunar month; no solar-month conversion."
    },
    "ear_rite_tithi_core_exclusion": {
      "verse": "3.7",
      "kind": "mask",
      "semantic": "martanda_ear_rite_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "matches": [
        3,
        7,
        8,
        10,
        13
      ],
      "activity": "ear_rite",
      "note": "Rikta, eighth, eleventh. Parva meaning/civil-day ownership remains separate."
    },
    "annaprashana_nakshatra_core_match": {
      "verse": "3.8",
      "kind": "mask",
      "semantic": "martanda_annaprashana_nakshatra_core_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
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
        14,
        16,
        20,
        21,
        22,
        23,
        25,
        26
      ],
      "activity": "annaprashana",
      "note": "Four nature groups, canonical 27-star projection omits Abhijit. No feeding or medical recommendation."
    },
    "annaprashana_tithi_core_exclusion": {
      "verse": "3.8",
      "kind": "mask",
      "semantic": "martanda_annaprashana_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "matches": [
        0,
        3,
        5,
        7,
        8,
        10,
        11,
        13
      ],
      "activity": "annaprashana",
      "note": "Nanda, Rikta, eighth and twelfth in both halves; independent raw table."
    },
    "choula_lunar_month_core_match": {
      "verse": "3.10",
      "kind": "mask",
      "semantic": "martanda_choula_lunar_month_core_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "lunar_month_name",
      "matches": [
        10,
        11,
        1,
        2
      ],
      "activity": "choula",
      "note": "Five months from Magha excluding Chaitra; family-custom clause remains separate."
    },
    "choula_nakshatra_match": {
      "verse": "3.11",
      "kind": "mask",
      "semantic": "martanda_choula_nakshatra_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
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
        17,
        21,
        22,
        23,
        26
      ],
      "activity": "choula",
      "note": "Named pairs and three-star groups; no disputed weekday/caste assignments."
    },
    "choula_tithi_core_exclusion": {
      "verse": "3.11",
      "kind": "mask",
      "semantic": "martanda_choula_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi30",
      "matches": [
        3,
        5,
        8,
        13,
        14,
        18,
        20,
        23,
        28
      ],
      "activity": "choula",
      "note": "Rikta both halves, sixth both halves, full moon as explicit subset; dark terminal rule not inferred."
    },
    "aksharambha_nakshatra_match": {
      "verse": "3.13",
      "kind": "mask",
      "semantic": "martanda_aksharambha_nakshatra_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        0,
        6,
        12,
        13,
        14,
        16,
        17,
        21,
        26
      ],
      "activity": "aksharambha",
      "note": "Letter-learning ceremony distinct from generic Vedic study; nine named stars."
    },
    "upanayana_bright_paksha_match": {
      "verse": "3.16",
      "kind": "mask",
      "semantic": "martanda_upanayana_bright_paksha_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi30",
      "matches": [
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14
      ],
      "activity": "upanayana",
      "note": "Bright fortnight condition only."
    },
    "upanayana_lunar_month_match": {
      "verse": "3.16",
      "kind": "mask",
      "semantic": "martanda_upanayana_lunar_month_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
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
      "note": "Five named lunar months from Magha; independent named-month convention."
    },
    "upanayana_tithi_core_exclusion": {
      "verse": "3.16",
      "kind": "mask",
      "semantic": "martanda_upanayana_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "tithi15",
      "matches": [
        3,
        6,
        8,
        12,
        13
      ],
      "activity": "upanayana",
      "note": "Rikta, seventh, thirteenth; anadhyaya ownership separate."
    },
    "upanayana_nakshatra_exclusion": {
      "verse": "3.17",
      "kind": "mask",
      "semantic": "martanda_upanayana_nakshatra_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "input": "nakshatra",
      "matches": [
        1,
        2,
        9,
        15,
        17
      ],
      "activity": "upanayana",
      "note": "Five explicit exceptions; false means not in this exclusion set, not complete suitability."
    },
    "vedic_study_pausha_tithi_core_exclusion": {
      "verse": "9.2",
      "kind": "conjunction_mask",
      "semantic": "martanda_vedic_study_pausha_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-9",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "lunar_month_name": [
          9
        ],
        "tithi30": [
          10,
          16,
          21,
          23
        ]
      },
      "activity": "vedic_study",
      "note": "Partial named-month study restrictions from digital root and translation. Raw angular tithi membership only; preceding/following civil-day extension 9.3, parva and other months independent."
    },
    "vedic_study_phalguna_tithi_core_exclusion": {
      "verse": "9.2",
      "kind": "conjunction_mask",
      "semantic": "martanda_vedic_study_phalguna_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-9",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "lunar_month_name": [
          11
        ],
        "tithi30": [
          16,
          21,
          23
        ]
      },
      "activity": "vedic_study",
      "note": "Partial named-month study restrictions from digital root and translation. Raw angular tithi membership only; preceding/following civil-day extension 9.3, parva and other months independent."
    },
    "vedic_study_magha_tithi_core_exclusion": {
      "verse": "9.2",
      "kind": "conjunction_mask",
      "semantic": "martanda_vedic_study_magha_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-9",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "lunar_month_name": [
          10
        ],
        "tithi30": [
          1,
          3,
          6,
          11,
          16,
          21,
          23
        ]
      },
      "activity": "vedic_study",
      "note": "Partial named-month study restrictions from digital root and translation. Raw angular tithi membership only; preceding/following civil-day extension 9.3, parva and other months independent."
    },
    "vedic_study_kartika_tithi_core_exclusion": {
      "verse": "9.2",
      "kind": "conjunction_mask",
      "semantic": "martanda_vedic_study_kartika_tithi_core_exclusion",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-9",
      "source_tier": "digital_transcription_provisional",
      "opt_in": true,
      "factors": {
        "lunar_month_name": [
          7
        ],
        "tithi30": [
          1,
          8,
          10,
          11,
          16,
          26,
          27
        ]
      },
      "activity": "vedic_study",
      "note": "Partial named-month study restrictions from digital root and translation. Raw angular tithi membership only; preceding/following civil-day extension 9.3, parva and other months independent."
    },
    "gochara_mercury_vedha_raw": {
      "verse": "Printed Vedha-koṣṭaka, p.155; Gocara vv.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_mercury_directed_vedha_raw",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "body": "mercury",
      "pairs": [
        [
          8,
          1
        ],
        [
          2,
          5
        ],
        [
          10,
          8
        ],
        [
          4,
          3
        ],
        [
          6,
          9
        ],
        [
          11,
          12
        ]
      ],
      "relation": "listed_favorable_to_blocker",
      "exempt": [
        "moon"
      ],
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          155
        ],
        "pdf_pages": [
          161
        ],
        "verse": "Vedha-koṣṭaka",
        "reading": "Printed favorable/blocking columns; do not symmetrize overlapping positions.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Forward listed pairs only; if any admitted target sign lacks a listed favorable row, unavailable. No inverse mapping inferred. Seven-body scope declared subset. Jupiter table marked cross-reference to Saṃskāra, not a new root verse."
    },
    "gochara_venus_vedha_raw": {
      "verse": "Printed Vedha-koṣṭaka, p.155; Gocara vv.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_venus_directed_vedha_raw",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "body": "venus",
      "pairs": [
        [
          2,
          7
        ],
        [
          1,
          8
        ],
        [
          4,
          10
        ],
        [
          5,
          9
        ],
        [
          11,
          3
        ],
        [
          8,
          5
        ],
        [
          3,
          1
        ],
        [
          12,
          6
        ],
        [
          9,
          11
        ]
      ],
      "relation": "listed_favorable_to_blocker",
      "exempt": [],
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          155
        ],
        "pdf_pages": [
          161
        ],
        "verse": "Vedha-koṣṭaka",
        "reading": "Printed favorable/blocking columns; do not symmetrize overlapping positions.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Forward listed pairs only; if any admitted target sign lacks a listed favorable row, unavailable. No inverse mapping inferred. Seven-body scope declared subset. Jupiter table marked cross-reference to Saṃskāra, not a new root verse."
    },
    "gochara_jupiter_vedha_raw": {
      "verse": "Printed Vedha-koṣṭaka, p.155; Gocara vv.2–3",
      "kind": "martanda_transit_vedha",
      "semantic": "martanda_gochara_jupiter_directed_vedha_raw",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "printed_passage_checked",
      "opt_in": true,
      "body": "jupiter",
      "pairs": [
        [
          2,
          12
        ],
        [
          5,
          4
        ],
        [
          11,
          8
        ],
        [
          7,
          3
        ],
        [
          9,
          10
        ]
      ],
      "relation": "listed_favorable_to_blocker",
      "exempt": [],
      "reference_basis": "one_based_12_sign_transit_from_natal_moon",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          155
        ],
        "pdf_pages": [
          161
        ],
        "verse": "Vedha-koṣṭaka",
        "reading": "Printed table marks Jupiter with footnote referring back to Saṃskāra chapter; preserve that scope.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Forward listed pairs only; if any admitted target sign lacks a listed favorable row, unavailable. No inverse mapping inferred. Seven-body scope declared subset. Jupiter table marked cross-reference to Saṃskāra, not a new root verse."
    },
    "bhava_effect_fraction": {
      "verse": "Marriage 26–27",
      "kind": "martanda_bhava_component",
      "component": "effect",
      "semantic": "martanda_bhava_effect_fraction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At sandhi the graha gives no phala, at bhava center full phala, intermediate effect by proportion; next bhava beyond junction. Cardinal opposition and trisection; sandhis halfway between adjacent centers.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "Exact normalized bhava effect interpolation from current Lagna and same-snapshot supplied tenth center. No whole-sign replacement or total strength claim."
    },
    "general_lagna_bhava_support": {
      "verse": "Saṃskāra 2 (sādhāraṇa-lagnabala) and Marriage 26–27",
      "kind": "martanda_bhava_component",
      "component": "lagna_support",
      "semantic": "martanda_general_lagna_bhava_support",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          12,
          57,
          58
        ],
        "pdf_pages": [
          18,
          63,
          64
        ],
        "verse": "Saṃskāra 2 and Marriage 26–27",
        "reading": "Saumya grahas praised in kendra/trikona; other grahas in sixth, eleventh and third. General scope subject to special chapter rules.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "houses": {
        "saumya": [
          1,
          4,
          5,
          7,
          9,
          10
        ],
        "anya": [
          3,
          6,
          11
        ]
      },
      "note": "Independent house-placement component. Planetary nature must be supplied under a compatible source convention, not borrowed from Mālā by default. Exact bhava reconstruction, zero effect at junction. Does not decide Lagna Śuddhi."
    },
    "marriage_mercury_bhava_waiver_location": {
      "verse": "Marriage 26–27",
      "kind": "martanda_bhava_component",
      "component": "waiver_location",
      "semantic": "martanda_marriage_mercury_bhava_waiver_location",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At sandhi the graha gives no phala, at bhava center full phala, intermediate effect by proportion; next bhava beyond junction. Cardinal opposition and trisection; sandhis halfway between adjacent centers.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "mercury",
      "houses": [
        1,
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "textual_waiver_count": 100,
      "note": "Actual reconstructed bhava membership and nonzero effect; independent strength still required. Textual count is not an additive score or automatic cancellation."
    },
    "marriage_venus_bhava_waiver_location": {
      "verse": "Marriage 26–27",
      "kind": "martanda_bhava_component",
      "component": "waiver_location",
      "semantic": "martanda_marriage_venus_bhava_waiver_location",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At sandhi the graha gives no phala, at bhava center full phala, intermediate effect by proportion; next bhava beyond junction. Cardinal opposition and trisection; sandhis halfway between adjacent centers.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "venus",
      "houses": [
        1,
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "textual_waiver_count": 200,
      "note": "Actual reconstructed bhava membership and nonzero effect; independent strength still required. Textual count is not an additive score or automatic cancellation."
    },
    "marriage_jupiter_bhava_waiver_location": {
      "verse": "Marriage 26–27",
      "kind": "martanda_bhava_component",
      "component": "waiver_location",
      "semantic": "martanda_marriage_jupiter_bhava_waiver_location",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At sandhi the graha gives no phala, at bhava center full phala, intermediate effect by proportion; next bhava beyond junction. Cardinal opposition and trisection; sandhis halfway between adjacent centers.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "jupiter",
      "houses": [
        1,
        4,
        5,
        7,
        9,
        10
      ],
      "activity": "marriage",
      "textual_waiver_count": 100000,
      "note": "Actual reconstructed bhava membership and nonzero effect; independent strength still required. Textual count is not an additive score or automatic cancellation."
    },
    "marriage_venus_sixth_bhava_restriction": {
      "verse": "Marriage 24,26–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_target_restriction",
      "semantic": "martanda_marriage_venus_sixth_bhava_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55
        ],
        "pdf_pages": [
          61
        ],
        "verse": "Marriage 24",
        "reading": "Venus sixth and Mars eighth are among the listed marriage placements associated with śuc / śoka (sorrow). Other placements remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "Bhava center full effect, sandhi no effect, intermediate proportional effect; cardinal trisection and midpoint sandhis.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "venus",
      "target_house": 6,
      "activity": "marriage",
      "note": "One exact bhava target only, nonzero effect fraction; not the preexisting whole-sign multi-house core."
    },
    "marriage_venus_sixth_specific_relief": {
      "verse": "Marriage 25–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_target_relief",
      "semantic": "martanda_marriage_venus_sixth_specific_relief",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55,
          56
        ],
        "pdf_pages": [
          61,
          62
        ],
        "verse": "Marriage 25",
        "reading": "Root and commentary: Venus in Virgo, Sagittarius or enemy signs Leo/Cancer even in sixth is not bhaṅgakṛt; Mars even in eighth in Mercury's or Moon's signs (Gemini, Virgo, Cancer), or astaṃgata, is not bhaṅgakṛt.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "Bhava center full effect, sandhi no effect, intermediate proportional effect; cardinal trisection and midpoint sandhis.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "venus",
      "target_house": 6,
      "activity": "marriage",
      "relief_signs": [
        3,
        4,
        5,
        8
      ],
      "combustion_alternative": false,
      "note": "Same actual bhava target as raw restriction. All four named signs normalized from the commentary. No inference about other house restrictions, general Bala or total marriage suitability."
    },
    "marriage_mars_eighth_bhava_restriction": {
      "verse": "Marriage 24,26–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_target_restriction",
      "semantic": "martanda_marriage_mars_eighth_bhava_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55
        ],
        "pdf_pages": [
          61
        ],
        "verse": "Marriage 24",
        "reading": "Venus sixth and Mars eighth are among the listed marriage placements associated with śuc / śoka (sorrow). Other placements remain separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "Bhava center full effect, sandhi no effect, intermediate proportional effect; cardinal trisection and midpoint sandhis.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "mars",
      "target_house": 8,
      "activity": "marriage",
      "note": "One exact bhava target only, nonzero effect fraction; not the preexisting whole-sign multi-house core."
    },
    "marriage_mars_eighth_specific_relief": {
      "verse": "Marriage 25–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_target_relief",
      "semantic": "martanda_marriage_mars_eighth_specific_relief",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55,
          56
        ],
        "pdf_pages": [
          61,
          62
        ],
        "verse": "Marriage 25",
        "reading": "Root and commentary: Venus in Virgo, Sagittarius or enemy signs Leo/Cancer even in sixth is not bhaṅgakṛt; Mars even in eighth in Mercury's or Moon's signs (Gemini, Virgo, Cancer), or astaṃgata, is not bhaṅgakṛt.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "Bhava center full effect, sandhi no effect, intermediate proportional effect; cardinal trisection and midpoint sandhis.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "mars",
      "target_house": 8,
      "activity": "marriage",
      "relief_signs": [
        2,
        3,
        5
      ],
      "combustion_alternative": true,
      "note": "Same actual bhava target as raw restriction. Explicit independently attested Mars astaṃgata status required only if no listed sign applies. No inference about other house restrictions, general Bala or total marriage suitability."
    },
    "marriage_moon_sixth_bhava_restriction": {
      "verse": "Marriage 24,26–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_target_restriction",
      "semantic": "martanda_marriage_moon_sixth_bhava_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55
        ],
        "pdf_pages": [
          61
        ],
        "verse": "Marriage 24",
        "reading": "रिपौ शशिसितौ; व्ययेऽब्जः; अष्टमाः कुजशुभाः. Commentary: sixth Moon/Venus, twelfth Moon, eighth Mars and saumya grahas, sorrow indications.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At center full bhava effect, at junction none; proportional interpolation and cardinal trisection.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "moon",
      "target_house": 6,
      "activity": "marriage",
      "note": "Specific actual Moon bhava and nonzero effect, independent of earlier whole-sign core."
    },
    "marriage_moon_sixth_specific_relief": {
      "verse": "Marriage 25–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_moon_target_relief",
      "semantic": "martanda_marriage_moon_sixth_specific_relief",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          62
        ],
        "verse": "Marriage 25 latter half, root and commentary",
        "reading": "अत्यारिविधुः; bright fortnight Moon in sixth or twelfth with favorable varga and favorable aspect; very strong Jupiter or Venus in selected Lagna; Moon gives favorable indication. Separate associated-Moon/Jupiter aspect clause not included.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At center full bhava effect, at junction none; proportional interpolation and cardinal trisection.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "moon",
      "target_house": 6,
      "activity": "marriage",
      "note": "Same target; bright paksha, independently attested favorable varga and aspect, and a strong Jupiter OR Venus in actual Lagna with nonzero effect. Complete source-specific strength, varga and aspect definitions unresolved."
    },
    "marriage_moon_twelfth_bhava_restriction": {
      "verse": "Marriage 24,26–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_target_restriction",
      "semantic": "martanda_marriage_moon_twelfth_bhava_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55
        ],
        "pdf_pages": [
          61
        ],
        "verse": "Marriage 24",
        "reading": "रिपौ शशिसितौ; व्ययेऽब्जः; अष्टमाः कुजशुभाः. Commentary: sixth Moon/Venus, twelfth Moon, eighth Mars and saumya grahas, sorrow indications.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At center full bhava effect, at junction none; proportional interpolation and cardinal trisection.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "moon",
      "target_house": 12,
      "activity": "marriage",
      "note": "Specific actual Moon bhava and nonzero effect, independent of earlier whole-sign core."
    },
    "marriage_moon_twelfth_specific_relief": {
      "verse": "Marriage 25–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_moon_target_relief",
      "semantic": "martanda_marriage_moon_twelfth_specific_relief",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          62
        ],
        "verse": "Marriage 25 latter half, root and commentary",
        "reading": "अत्यारिविधुः; bright fortnight Moon in sixth or twelfth with favorable varga and favorable aspect; very strong Jupiter or Venus in selected Lagna; Moon gives favorable indication. Separate associated-Moon/Jupiter aspect clause not included.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At center full bhava effect, at junction none; proportional interpolation and cardinal trisection.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "body": "moon",
      "target_house": 12,
      "activity": "marriage",
      "note": "Same target; bright paksha, independently attested favorable varga and aspect, and a strong Jupiter OR Venus in actual Lagna with nonzero effect. Complete source-specific strength, varga and aspect definitions unresolved."
    },
    "marriage_selected_benefic_eighth_bhava_restriction": {
      "verse": "Marriage 24,26–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_selected_benefic_eighth",
      "semantic": "martanda_marriage_selected_benefic_eighth_bhava_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          55
        ],
        "pdf_pages": [
          61
        ],
        "verse": "Marriage 24",
        "reading": "रिपौ शशिसितौ; व्ययेऽब्जः; अष्टमाः कुजशुभाः. Commentary: sixth Moon/Venus, twelfth Moon, eighth Mars and saumya grahas, sorrow indications.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At center full bhava effect, at junction none; proportional interpolation and cardinal trisection.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "target_house": 8,
      "activity": "marriage",
      "note": "Explicit selected non-Mars classical graha and source-attested saumya classification. Only one subject, not complete benefic membership or occupancy; no blanket waiver or borrowed Mālā table."
    },
    "marriage_moon_association_restriction": {
      "verse": "Marriage 13,25",
      "kind": "martanda_bhava_component",
      "component": "marriage_moon_association",
      "semantic": "martanda_marriage_moon_association_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          62
        ],
        "verse": "Marriage 25 latter clause and commentary, referring to earlier prohibition",
        "reading": "The commentary glosses sagraha as Moon accompanied by other planets apart from Mercury and Jupiter; Jupiter in kendra and its own amsha aspecting such a Moon makes it auspicious. Marathi explanation explicitly says own navamsha.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Declared same-rashi nine-graha projection, excluding Moon self, Mercury and Jupiter; six possible associates. Missing positions do not prove absence."
    },
    "marriage_moon_association_specific_relief": {
      "verse": "Marriage 13,25,26–27",
      "kind": "martanda_bhava_component",
      "component": "marriage_moon_association_relief",
      "semantic": "martanda_marriage_moon_association_specific_relief",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          56
        ],
        "pdf_pages": [
          62
        ],
        "verse": "Marriage 25 latter clause and commentary, referring to earlier prohibition",
        "reading": "The commentary glosses sagraha as Moon accompanied by other planets apart from Mercury and Jupiter; Jupiter in kendra and its own amsha aspecting such a Moon makes it auspicious. Marathi explanation explicitly says own navamsha.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "geometry_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57,
          58
        ],
        "pdf_pages": [
          63,
          64
        ],
        "verse": "Marriage 26–27",
        "reading": "At center full bhava effect, at junction none; proportional interpolation and cardinal trisection.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Same association target AND Jupiter in actual kendra with nonzero effect, own D9 (Sagittarius/Pisces), and independently attested qualifying Jupiter-to-Moon aspect. No borrowed aspect threshold."
    },
    "marriage_mahapata_restriction": {
      "verse": "Marriage 21",
      "kind": "martanda_bhava_component",
      "component": "marriage_mahapata_event",
      "semantic": "martanda_marriage_mahapata_restriction",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          52,
          53
        ],
        "pdf_pages": [
          58,
          59
        ],
        "verse": "Marriage 21, Marathi explanation",
        "reading": "Mahapata is discussed among adverse time conditions. The Marathi explanation identifies the Vyatipata and Vaidhrtipata occurrence times supplied in a calculated panchanga; refers their calculation to astronomical works.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Explicit complete externally supplied Mahapata interval membership: Vyatipata and Vaidhrtipata occurrences, not ordinary named yoga indices. No astronomical event solver."
    },
    "marriage_mahapata_luminary_relief": {
      "verse": "Marriage 21,26",
      "kind": "martanda_bhava_component",
      "component": "marriage_mahapata_luminary_relief",
      "semantic": "martanda_marriage_mahapata_luminary_relief",
      "source": "https://commons.wikimedia.org/wiki/File:मुहुर्तमार्तंड-स्वकृत_मार्तंडवल्लभा_टीका-मराठी_भाषांतर_यांसहित.pdf",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          57
        ],
        "pdf_pages": [
          63
        ],
        "verse": "Marriage 26, root and Sanskrit/Marathi commentary",
        "reading": "Lagna when Sun and Moon have ojas (bala) destroys patadika. Marathi explanation names Mahapata among the defects. The commentary also states that weak cancelling agents are not effective. No numerical luminary strength threshold or requirement of both luminaries occupying Lagna stated.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Active Mahapata target and compatible current Lagna/Sun/Moon with independently attested source-specific sufficient strength of both luminaries. No house requirement or count score. Other named defects unimplemented."
    },
    "marriage_visha_interval_restriction": {
      "verse": "Marriage 22–23",
      "kind": "martanda_bhava_component",
      "component": "marriage_visha_interval",
      "semantic": "martanda_marriage_visha_interval_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          53,
          54,
          55
        ],
        "pdf_pages": [
          59,
          60,
          61
        ],
        "verse": "Marriage 22–23 root and Sanskrit/Marathi commentary",
        "reading": "Scale nakshatra onset and four ghatis by actual transit span. Five alternative relief conditions: Moon in benefic sign, aspected by a benefic friend, own navamsha, specified houses, or suitably strong Lagna lord in specified houses. Sanskrit commentary explicitly excludes prohibited marriage positions, discussing seventh; Marathi includes first for Lagna lord.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Reuses existing nakshatra_visha_interval definition and operator without copying the table. Requires explicit zero boundary errors for marriage judgment."
    },
    "marriage_visha_specific_relief": {
      "verse": "Marriage 22–23",
      "kind": "martanda_bhava_component",
      "component": "marriage_visha_relief",
      "semantic": "martanda_marriage_visha_specific_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          53,
          54,
          55
        ],
        "pdf_pages": [
          59,
          60,
          61
        ],
        "verse": "Marriage 22–23 root and Sanskrit/Marathi commentary",
        "reading": "Scale nakshatra onset and four ghatis by actual transit span. Five alternative relief conditions: Moon in benefic sign, aspected by a benefic friend, own navamsha, specified houses, or suitably strong Lagna lord in specified houses. Sanskrit commentary explicitly excludes prohibited marriage positions, discussing seventh; Marathi includes first for Lagna lord.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Active interval and any of five alternatives. Current equal sidereal sign lords and D9; actual nonzero bhava effect, Moon 4/5/9/10, Lagna lord 1/4/5/9/10 with permitted placement and sufficient strength. Seventh excluded; no automatic import of benefic, friendship or aspect definitions."
    },
    "marriage_lagna_shadvarga_restriction": {
      "verse": "Marriage 34–35",
      "kind": "martanda_bhava_component",
      "component": "marriage_lagna_shadvarga",
      "semantic": "martanda_marriage_lagna_shadvarga_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          66,
          67
        ],
        "pdf_pages": [
          72,
          73
        ],
        "verse": "Marriage 34–35, root and Sanskrit/Marathi commentary",
        "reading": "Six vargas; favorable divisions of benefics, alternative authority uses friends; Lagna should not have fewer than four. Rasi, Hora, Drekkana, Navamsa, Dvadasamsa and unequal Trimsamsa defined.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Fewer than four favorable divisions among D1/D2/D3/D9/D12/D30. Explicit primary benefic-lord or alternative natural-friend opinion; alternative reference direction declared, not total strength or cancellation. Existing SVM projections and joint closed angular error cells."
    },
    "graha_own_or_exalted_sign": {
      "verse": "Saṃskāra 15",
      "kind": "martanda_bhava_component",
      "component": "graha_own_or_exalted_sign",
      "semantic": "martanda_graha_own_or_exalted_sign",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          33
        ],
        "verse": "Saṃskāra 15 root and Sanskrit/Marathi commentary, including Bṛhajjātaka quotation",
        "reading": "Jupiter in natal-relative 12, 4, 8 is adverse even with worship; own sign or exaltation makes him favorable even there. Apply likewise from the girl's birth sign. Commentary identifies Dhanu/Mīna as Jupiter's own signs and Karka as exaltation, and quotes the seven classical exaltation signs.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "Selected seven-classical-body equal-sign dignity membership; own/exalted, opposite debilitation and directional sign-lord relation are retained per admitted sign. No exact-peak score, total strength, or automatic waiver."
    },
    "marriage_jupiter_natal_adverse_restriction": {
      "verse": "Saṃskāra 15",
      "kind": "martanda_bhava_component",
      "component": "marriage_jupiter_natal_adverse",
      "semantic": "martanda_marriage_jupiter_natal_adverse_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          33
        ],
        "verse": "Saṃskāra 15 root and Sanskrit/Marathi commentary, including Bṛhajjātaka quotation",
        "reading": "Jupiter in natal-relative 12, 4, 8 is adverse even with worship; own sign or exaltation makes him favorable even there. Apply likewise from the girl's birth sign. Commentary identifies Dhanu/Mīna as Jupiter's own signs and Karka as exaltation, and quotes the seven classical exaltation signs.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Explicit bride natal Moon sign; current Jupiter relative signs 4,8,12 only, no overall transit judgment."
    },
    "marriage_jupiter_natal_dignity_relief": {
      "verse": "Saṃskāra 15",
      "kind": "martanda_bhava_component",
      "component": "marriage_jupiter_natal_dignity_relief",
      "semantic": "martanda_marriage_jupiter_natal_dignity_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          27
        ],
        "pdf_pages": [
          33
        ],
        "verse": "Saṃskāra 15 root and Sanskrit/Marathi commentary, including Bṛhajjātaka quotation",
        "reading": "Jupiter in natal-relative 12, 4, 8 is adverse even with worship; own sign or exaltation makes him favorable even there. Apply likewise from the girl's birth sign. Commentary identifies Dhanu/Mīna as Jupiter's own signs and Karka as exaltation, and quotes the seven classical exaltation signs.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Same admitted Jupiter sign satisfies both the target and own/exalted sign membership. No worship or Vedha inference."
    },
    "upanayana_selected_graha_dignity_support": {
      "verse": "Saṃskāra 17",
      "kind": "martanda_bhava_component",
      "component": "thread_dignity_support",
      "semantic": "martanda_upanayana_selected_graha_dignity_support",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-3",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          29
        ],
        "pdf_pages": [
          35
        ],
        "verse": "Saṃskāra 17",
        "reading": "Veda lords Jupiter, Venus, Mars, Mercury; benefics and Veda lord in own/exalted divisions and kendra/trikona. Separate strong Veda lord criterion.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "upanayana",
      "note": "Selected benefic or explicitly chosen Veda lord, own/exalted sign or own D9 plus whole-sign kendra/trikona; not full Bala or collective Phala."
    },
    "travel_selected_natal_dignity_support": {
      "verse": "Travel 10–11",
      "kind": "martanda_bhava_component",
      "component": "travel_natal_dignity_support",
      "semantic": "martanda_travel_selected_natal_dignity_support",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          117
        ],
        "pdf_pages": [
          123
        ],
        "verse": "Travel 10–11",
        "reading": "Commentary specifies natal own, exalted or friend sign of the adverse graha and its presence in travel Lagna. Independent adverse conditions retained.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "travel",
      "note": "Fixed classical papa subset Sun/Mars/Saturn; independently sourced natal own/exalted/friend sign and current Lagna occupancy. No universal cancellation."
    },
    "marriage_jamitra_lagna_restriction": {
      "verse": "Marriage 33–34",
      "kind": "martanda_bhava_component",
      "component": "jamitra_core_target",
      "semantic": "martanda_marriage_jamitra_lagna_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          65,
          66
        ],
        "pdf_pages": [
          71,
          72
        ],
        "verse": "Marriage 33–34",
        "reading": "Seventh from Lagna or Moon, with distinct exceptions: qualified benefic full aspect to seventh; Sun in 3/6/11 from Lagna; benefic in 1/4/5/9/10 full aspect to Moon. Degree-dependent clause remains unimplemented.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Declared whole-sign classical subset; target-specific only. Degree-dependent and broader varga interpretations pending.",
      "reference": "lagna"
    },
    "marriage_jamitra_lagna_specific_relief": {
      "verse": "Marriage 33–34",
      "kind": "martanda_bhava_component",
      "component": "jamitra_core_relief",
      "semantic": "martanda_marriage_jamitra_lagna_specific_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          65,
          66
        ],
        "pdf_pages": [
          71,
          72
        ],
        "verse": "Marriage 33–34",
        "reading": "Seventh from Lagna or Moon, with distinct exceptions: qualified benefic full aspect to seventh; Sun in 3/6/11 from Lagna; benefic in 1/4/5/9/10 full aspect to Moon. Degree-dependent clause remains unimplemented.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Declared whole-sign classical subset; target-specific only. Degree-dependent and broader varga interpretations pending.",
      "reference": "lagna"
    },
    "marriage_jamitra_moon_restriction": {
      "verse": "Marriage 33–34",
      "kind": "martanda_bhava_component",
      "component": "jamitra_core_target",
      "semantic": "martanda_marriage_jamitra_moon_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          65,
          66
        ],
        "pdf_pages": [
          71,
          72
        ],
        "verse": "Marriage 33–34",
        "reading": "Seventh from Lagna or Moon, with distinct exceptions: qualified benefic full aspect to seventh; Sun in 3/6/11 from Lagna; benefic in 1/4/5/9/10 full aspect to Moon. Degree-dependent clause remains unimplemented.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Declared whole-sign classical subset; target-specific only. Degree-dependent and broader varga interpretations pending.",
      "reference": "moon"
    },
    "marriage_jamitra_moon_specific_relief": {
      "verse": "Marriage 33–34",
      "kind": "martanda_bhava_component",
      "component": "jamitra_core_relief",
      "semantic": "martanda_marriage_jamitra_moon_specific_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          65,
          66
        ],
        "pdf_pages": [
          71,
          72
        ],
        "verse": "Marriage 33–34",
        "reading": "Seventh from Lagna or Moon, with distinct exceptions: qualified benefic full aspect to seventh; Sun in 3/6/11 from Lagna; benefic in 1/4/5/9/10 full aspect to Moon. Degree-dependent clause remains unimplemented.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "note": "Declared whole-sign classical subset; target-specific only. Degree-dependent and broader varga interpretations pending.",
      "reference": "moon"
    },
    "marriage_kartari_lagna_restriction": {
      "verse": "Marriage 28",
      "kind": "martanda_bhava_component",
      "component": "kartari_target",
      "semantic": "martanda_marriage_kartari_lagna_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          60,
          61
        ],
        "pdf_pages": [
          66,
          67
        ],
        "verse": "Marriage 28 root and Sanskrit/Marathi commentary",
        "reading": "Krura planets in twelfth and second from Moon or Lagna; second retrograde and twelfth direct make Mahakartari. Relief: Jupiter twelfth, benefic Lagna, Moon second, benefic second, Jupiter/Venus/Mercury in kendra/trikona, or both causative planets debilitated. Commentary glosses tanu as Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "reference": "lagna",
      "note": "Two distinct adverse bodies in adjacent twelfth and second signs; nine-graha nature from Martanda 2.3."
    },
    "marriage_mahakartari_lagna_match": {
      "verse": "Marriage 28",
      "kind": "martanda_bhava_component",
      "component": "kartari_maha",
      "semantic": "martanda_marriage_mahakartari_lagna_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          60,
          61
        ],
        "pdf_pages": [
          66,
          67
        ],
        "verse": "Marriage 28 root and Sanskrit/Marathi commentary",
        "reading": "Krura planets in twelfth and second from Moon or Lagna; second retrograde and twelfth direct make Mahakartari. Relief: Jupiter twelfth, benefic Lagna, Moon second, benefic second, Jupiter/Venus/Mercury in kendra/trikona, or both causative planets debilitated. Commentary glosses tanu as Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "reference": "lagna",
      "note": "Active pair plus direct twelfth and retrograde second; exact same-snapshot attested motion, no inferred node motion."
    },
    "marriage_kartari_lagna_specific_relief": {
      "verse": "Marriage 28",
      "kind": "martanda_bhava_component",
      "component": "kartari_relief",
      "semantic": "martanda_marriage_kartari_lagna_specific_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          60,
          61
        ],
        "pdf_pages": [
          66,
          67
        ],
        "verse": "Marriage 28 root and Sanskrit/Marathi commentary",
        "reading": "Krura planets in twelfth and second from Moon or Lagna; second retrograde and twelfth direct make Mahakartari. Relief: Jupiter twelfth, benefic Lagna, Moon second, benefic second, Jupiter/Venus/Mercury in kendra/trikona, or both causative planets debilitated. Commentary glosses tanu as Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "reference": "lagna",
      "note": "Six listed alternatives, selected current-Lagna reference for positional exceptions; both-debilitated evaluated per active pair, no node dignity invented."
    },
    "marriage_kartari_moon_restriction": {
      "verse": "Marriage 28",
      "kind": "martanda_bhava_component",
      "component": "kartari_target",
      "semantic": "martanda_marriage_kartari_moon_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          60,
          61
        ],
        "pdf_pages": [
          66,
          67
        ],
        "verse": "Marriage 28 root and Sanskrit/Marathi commentary",
        "reading": "Krura planets in twelfth and second from Moon or Lagna; second retrograde and twelfth direct make Mahakartari. Relief: Jupiter twelfth, benefic Lagna, Moon second, benefic second, Jupiter/Venus/Mercury in kendra/trikona, or both causative planets debilitated. Commentary glosses tanu as Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "reference": "moon",
      "note": "Two distinct adverse bodies in adjacent twelfth and second signs; nine-graha nature from Martanda 2.3."
    },
    "marriage_mahakartari_moon_match": {
      "verse": "Marriage 28",
      "kind": "martanda_bhava_component",
      "component": "kartari_maha",
      "semantic": "martanda_marriage_mahakartari_moon_match",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          60,
          61
        ],
        "pdf_pages": [
          66,
          67
        ],
        "verse": "Marriage 28 root and Sanskrit/Marathi commentary",
        "reading": "Krura planets in twelfth and second from Moon or Lagna; second retrograde and twelfth direct make Mahakartari. Relief: Jupiter twelfth, benefic Lagna, Moon second, benefic second, Jupiter/Venus/Mercury in kendra/trikona, or both causative planets debilitated. Commentary glosses tanu as Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "reference": "moon",
      "note": "Active pair plus direct twelfth and retrograde second; exact same-snapshot attested motion, no inferred node motion."
    },
    "marriage_kartari_moon_specific_relief": {
      "verse": "Marriage 28",
      "kind": "martanda_bhava_component",
      "component": "kartari_relief",
      "semantic": "martanda_marriage_kartari_moon_specific_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          60,
          61
        ],
        "pdf_pages": [
          66,
          67
        ],
        "verse": "Marriage 28 root and Sanskrit/Marathi commentary",
        "reading": "Krura planets in twelfth and second from Moon or Lagna; second retrograde and twelfth direct make Mahakartari. Relief: Jupiter twelfth, benefic Lagna, Moon second, benefic second, Jupiter/Venus/Mercury in kendra/trikona, or both causative planets debilitated. Commentary glosses tanu as Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "activity": "marriage",
      "reference": "moon",
      "note": "Six listed alternatives, selected current-Lagna reference for positional exceptions; both-debilitated evaluated per active pair, no node dignity invented."
    },
    "martanda_pancaka_category": {
      "verse": "Marriage 29",
      "kind": "martanda_bhava_component",
      "component": "pancaka_category",
      "semantic": "martanda_martanda_pancaka_category",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          61,
          62
        ],
        "pdf_pages": [
          67,
          68
        ],
        "verse": "Marriage 29 root and Sanskrit/Marathi commentary",
        "reading": "Completed tithis from bright Pratipada plus one-based Lagna, modulo nine. Example 14 + Scorpio 8 = 22, remainder 4 Raja. Residues 8 disease, 2 fire, 4 king, 6 thief, 1 death; 0,3,5,7 none. Contextual weekday/time/undertaking alternatives. Hine tanau: weak Lagna condition, commentary says not harmful with nondeficient Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "Bright-first completed tithis plus one-based Lagna modulo nine. No imported month/weekday/nakshatra arithmetic."
    },
    "martanda_pancaka_context_restriction": {
      "verse": "Marriage 29",
      "kind": "martanda_bhava_component",
      "component": "pancaka_context",
      "semantic": "martanda_martanda_pancaka_context_restriction",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          61,
          62
        ],
        "pdf_pages": [
          67,
          68
        ],
        "verse": "Marriage 29 root and Sanskrit/Marathi commentary",
        "reading": "Completed tithis from bright Pratipada plus one-based Lagna, modulo nine. Example 14 + Scorpio 8 = 22, remainder 4 Raja. Residues 8 disease, 2 fire, 4 king, 6 thief, 1 death; 0,3,5,7 none. Contextual weekday/time/undertaking alternatives. Hine tanau: weak Lagna condition, commentary says not harmful with nondeficient Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "OR of the listed weekday, day/night/twilight and activity scopes. House-work mapping explicitly selected."
    },
    "martanda_pancaka_lagna_relief": {
      "verse": "Marriage 29",
      "kind": "martanda_bhava_component",
      "component": "pancaka_lagna_relief",
      "semantic": "martanda_martanda_pancaka_lagna_relief",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "printed_pages": [
          61,
          62
        ],
        "pdf_pages": [
          67,
          68
        ],
        "verse": "Marriage 29 root and Sanskrit/Marathi commentary",
        "reading": "Completed tithis from bright Pratipada plus one-based Lagna, modulo nine. Example 14 + Scorpio 8 = 22, remainder 4 Raja. Residues 8 disease, 2 fire, 4 king, 6 thief, 1 death; 0,3,5,7 none. Contextual weekday/time/undertaking alternatives. Hine tanau: weak Lagna condition, commentary says not harmful with nondeficient Lagna.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "opt_in": true,
      "note": "Active contextual target AND independently attested not-weak Lagna, not inferred from four favorable vargas."
    },
    "marriage_birth_moon_eighth_restriction": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_birth_moon_eighth_restriction",
      "kind": "martanda_bhava_component",
      "component": "natal_eighth",
      "reference": "birth_moon",
      "activity": "marriage",
      "verse": "Marriage 30",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 30",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          68
        ],
        "reading": "Birth Moon and birth ascendant each have an eighth sign; same or mutually friendly lords provide the explicit selected exception. Favorable Navamsa of Kumbha, Kanya, Mithuna and Dhanu. Other eighth-lord/occupant varga clauses and weakness are separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected direct eighth-sign subset only; independent natal reference; same or mutually naturally friendly natal/eighth sign lords. Other eighth-lord/occupant vargas and strength remain unresolved."
    },
    "marriage_birth_moon_eighth_specific_relief": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_birth_moon_eighth_specific_relief",
      "kind": "martanda_bhava_component",
      "component": "natal_eighth_relief",
      "reference": "birth_moon",
      "activity": "marriage",
      "verse": "Marriage 30",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 30",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          68
        ],
        "reading": "Birth Moon and birth ascendant each have an eighth sign; same or mutually friendly lords provide the explicit selected exception. Favorable Navamsa of Kumbha, Kanya, Mithuna and Dhanu. Other eighth-lord/occupant varga clauses and weakness are separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected direct eighth-sign subset only; independent natal reference; same or mutually naturally friendly natal/eighth sign lords. Other eighth-lord/occupant vargas and strength remain unresolved."
    },
    "marriage_birth_lagna_eighth_restriction": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_birth_lagna_eighth_restriction",
      "kind": "martanda_bhava_component",
      "component": "natal_eighth",
      "reference": "birth_lagna",
      "activity": "marriage",
      "verse": "Marriage 30",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 30",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          68
        ],
        "reading": "Birth Moon and birth ascendant each have an eighth sign; same or mutually friendly lords provide the explicit selected exception. Favorable Navamsa of Kumbha, Kanya, Mithuna and Dhanu. Other eighth-lord/occupant varga clauses and weakness are separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected direct eighth-sign subset only; independent natal reference; same or mutually naturally friendly natal/eighth sign lords. Other eighth-lord/occupant vargas and strength remain unresolved."
    },
    "marriage_birth_lagna_eighth_specific_relief": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_birth_lagna_eighth_specific_relief",
      "kind": "martanda_bhava_component",
      "component": "natal_eighth_relief",
      "reference": "birth_lagna",
      "activity": "marriage",
      "verse": "Marriage 30",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 30",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          68
        ],
        "reading": "Birth Moon and birth ascendant each have an eighth sign; same or mutually friendly lords provide the explicit selected exception. Favorable Navamsa of Kumbha, Kanya, Mithuna and Dhanu. Other eighth-lord/occupant varga clauses and weakness are separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected direct eighth-sign subset only; independent natal reference; same or mutually naturally friendly natal/eighth sign lords. Other eighth-lord/occupant vargas and strength remain unresolved."
    },
    "marriage_lagna_navamsa_praised_sign": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_lagna_navamsa_praised_sign",
      "kind": "martanda_bhava_component",
      "component": "praised_navamsa",
      "activity": "marriage",
      "verse": "Marriage 30",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 30",
        "printed_pages": [
          62
        ],
        "pdf_pages": [
          68
        ],
        "reading": "Birth Moon and birth ascendant each have an eighth sign; same or mutually friendly lords provide the explicit selected exception. Favorable Navamsa of Kumbha, Kanya, Mithuna and Dhanu. Other eighth-lord/occupant varga clauses and weakness are separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Four listed D9 signs only, not a universal favorable Lagna."
    },
    "marriage_final_navamsa_nonvargottama_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_final_navamsa_nonvargottama_exclusion",
      "kind": "martanda_bhava_component",
      "component": "final_navamsa",
      "activity": "marriage",
      "verse": "Marriage 31",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 31",
        "printed_pages": [
          63
        ],
        "pdf_pages": [
          69
        ],
        "reading": "Final Navamsa except Vargottama; movable Navamsa in movable sign with Moon in Tula/Makara; commentary clarifies conditional scope. Five-planet qualification and other degree/time clauses not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Ninth D9 cell of the current D1 sign, except D1=D9."
    },
    "marriage_movable_navamsa_moon_condition_exclusion": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_movable_navamsa_moon_condition_exclusion",
      "kind": "martanda_bhava_component",
      "component": "movable_navamsa",
      "activity": "marriage",
      "verse": "Marriage 31",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_tier": "source_based_reconstruction",
      "source_witness_id": "martanda_1897",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 31",
        "printed_pages": [
          63
        ],
        "pdf_pages": [
          69
        ],
        "reading": "Final Navamsa except Vargottama; movable Navamsa in movable sign with Moon in Tula/Makara; commentary clarifies conditional scope. Five-planet qualification and other degree/time clauses not inferred.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Movable D1 and movable D9 with Moon in Libra or Capricorn; selected conditional commentary interpretation."
    },
    "dark_terminal_civil_day_exclusion": {
      "kind": "pending",
      "verse": "Tyajya 1 commentary (digital 1.2)",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-1",
      "note": "Separate civil-day ownership remains unresolved; instantaneous dark-terminal tithi predicate does not establish four sunrise days."
    },
    "marriage_udaya_shuddhi_support": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_udaya_shuddhi_support",
      "kind": "martanda_bhava_component",
      "component": "marriage32_shuddhi",
      "reference": "lagna",
      "activity": "marriage",
      "verse": "Marriage 32",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 32",
        "printed_pages": [
          64,
          65
        ],
        "pdf_pages": [
          70,
          71
        ],
        "reading": "Lagna and Navamsa joined/aspected by respective lords, or cross-occupied or cross-aspected by lords. Analogous seventh signs for Asta. Hora: subtract Sun from Lagna, double remaining signs, count weekday lord sequence Sun Venus Mercury Moon Saturn Jupiter Mars.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected sign-level own-lord joined/aspected OR reciprocal lord occupancy OR reciprocal aspects. Explicit full/nonzero aspect convention, no total Lagna Bala."
    },
    "marriage_asta_shuddhi_support": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_asta_shuddhi_support",
      "kind": "martanda_bhava_component",
      "component": "marriage32_shuddhi",
      "reference": "seventh",
      "activity": "marriage",
      "verse": "Marriage 32",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 32",
        "printed_pages": [
          64,
          65
        ],
        "pdf_pages": [
          70,
          71
        ],
        "reading": "Lagna and Navamsa joined/aspected by respective lords, or cross-occupied or cross-aspected by lords. Analogous seventh signs for Asta. Hora: subtract Sun from Lagna, double remaining signs, count weekday lord sequence Sun Venus Mercury Moon Saturn Jupiter Mars.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "Selected sign-level own-lord joined/aspected OR reciprocal lord occupancy OR reciprocal aspects. Explicit full/nonzero aspect convention, no total Lagna Bala."
    },
    "marriage_geometric_hora_lord": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_geometric_hora_lord",
      "kind": "martanda_bhava_component",
      "component": "marriage32_hora",
      "activity": "marriage",
      "verse": "Marriage 32",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 32",
        "printed_pages": [
          64,
          65
        ],
        "pdf_pages": [
          70,
          71
        ],
        "reading": "Lagna and Navamsa joined/aspected by respective lords, or cross-occupied or cross-aspected by lords. Analogous seventh signs for Asta. Hora: subtract Sun from Lagna, double remaining signs, count weekday lord sequence Sun Venus Mercury Moon Saturn Jupiter Mars.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "note": "15-degree sectors of wrapped current Lagna minus Sun, starting from enclosing weekday lord. This is a geometric Hora, not Dipaka's fixed-duration one. Valence and full strength not inferred."
    },
    "travel_lagna_natal_nonupachaya_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-martanda.travel_lagna_natal_nonupachaya_exclusion",
      "verse": "Travel 7–8",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Travel 7–8",
        "printed_pages": [
          115,
          116
        ],
        "pdf_pages": [
          121,
          122
        ],
        "reading": "Avoid own natal sign and non-upachaya signs; Aquarius and five prishthodaya signs. Directional lords clockwise from east: Sun Venus Mars Rahu Saturn Moon Mercury Jupiter. Kendra support; Lalatagata exclusions: E Sun 1; SE Venus 11/12; S Mars 10; SW Rahu 8/9; W Saturn 7; NW Moon 5/6; N Mercury 4; NE Jupiter 2/3.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "travel_direction_component",
      "component": "natal_nonupachaya",
      "note": "Whole-sign natal Moon reference, adverse unless 3/6/10/11. Explicit natal source."
    },
    "travel_lagna_aquarius_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-martanda.travel_lagna_aquarius_exclusion",
      "verse": "Travel 7–8",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Travel 7–8",
        "printed_pages": [
          115,
          116
        ],
        "pdf_pages": [
          121,
          122
        ],
        "reading": "Avoid own natal sign and non-upachaya signs; Aquarius and five prishthodaya signs. Directional lords clockwise from east: Sun Venus Mars Rahu Saturn Moon Mercury Jupiter. Kendra support; Lalatagata exclusions: E Sun 1; SE Venus 11/12; S Mars 10; SW Rahu 8/9; W Saturn 7; NW Moon 5/6; N Mercury 4; NE Jupiter 2/3.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "lagna_sign",
      "matches": [
        10
      ],
      "note": "Selected Aquarius Lagna raw prohibition, no automatic cancellation."
    },
    "travel_lagna_prishthodaya_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-martanda.travel_lagna_prishthodaya_exclusion",
      "verse": "Travel 7–8",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Travel 7–8",
        "printed_pages": [
          115,
          116
        ],
        "pdf_pages": [
          121,
          122
        ],
        "reading": "Avoid own natal sign and non-upachaya signs; Aquarius and five prishthodaya signs. Directional lords clockwise from east: Sun Venus Mars Rahu Saturn Moon Mercury Jupiter. Kendra support; Lalatagata exclusions: E Sun 1; SE Venus 11/12; S Mars 10; SW Rahu 8/9; W Saturn 7; NW Moon 5/6; N Mercury 4; NE Jupiter 2/3.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "mask",
      "input": "lagna_sign",
      "matches": [
        0,
        1,
        3,
        8,
        9
      ],
      "note": "Five named prishthodaya signs in commentary."
    },
    "travel_direction_lalatagata_exclusion": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-martanda.travel_direction_lalatagata_exclusion",
      "verse": "Travel 7–8",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Travel 7–8",
        "printed_pages": [
          115,
          116
        ],
        "pdf_pages": [
          121,
          122
        ],
        "reading": "Avoid own natal sign and non-upachaya signs; Aquarius and five prishthodaya signs. Directional lords clockwise from east: Sun Venus Mars Rahu Saturn Moon Mercury Jupiter. Kendra support; Lalatagata exclusions: E Sun 1; SE Venus 11/12; S Mars 10; SW Rahu 8/9; W Saturn 7; NW Moon 5/6; N Mercury 4; NE Jupiter 2/3.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "travel_direction_component",
      "component": "lalatagata",
      "directions": [
        "east",
        "southeast",
        "south",
        "southwest",
        "west",
        "northwest",
        "north",
        "northeast"
      ],
      "bodies": [
        "sun",
        "venus",
        "mars",
        "rahu",
        "saturn",
        "moon",
        "mercury",
        "jupiter"
      ],
      "prohibited_houses": [
        [
          1
        ],
        [
          11,
          12
        ],
        [
          10
        ],
        [
          8,
          9
        ],
        [
          7
        ],
        [
          5,
          6
        ],
        [
          4
        ],
        [
          2,
          3
        ]
      ],
      "note": "7.7–8 explicit direction lord and selected whole-sign positions. Kendra support requires absence of that direction's Lalatagata condition; does not cancel unrelated restrictions."
    },
    "travel_direction_lord_kendra_support": {
      "activity": "travel",
      "opt_in": true,
      "semantic": "muhurta-martanda.travel_direction_lord_kendra_support",
      "verse": "Travel 7–8",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-7",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Travel 7–8",
        "printed_pages": [
          115,
          116
        ],
        "pdf_pages": [
          121,
          122
        ],
        "reading": "Avoid own natal sign and non-upachaya signs; Aquarius and five prishthodaya signs. Directional lords clockwise from east: Sun Venus Mars Rahu Saturn Moon Mercury Jupiter. Kendra support; Lalatagata exclusions: E Sun 1; SE Venus 11/12; S Mars 10; SW Rahu 8/9; W Saturn 7; NW Moon 5/6; N Mercury 4; NE Jupiter 2/3.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "kind": "travel_direction_component",
      "component": "direction_kendra",
      "directions": [
        "east",
        "southeast",
        "south",
        "southwest",
        "west",
        "northwest",
        "north",
        "northeast"
      ],
      "bodies": [
        "sun",
        "venus",
        "mars",
        "rahu",
        "saturn",
        "moon",
        "mercury",
        "jupiter"
      ],
      "prohibited_houses": [
        [
          1
        ],
        [
          11,
          12
        ],
        [
          10
        ],
        [
          8,
          9
        ],
        [
          7
        ],
        [
          5,
          6
        ],
        [
          4
        ],
        [
          2,
          3
        ]
      ],
      "note": "7.7–8 explicit direction lord and selected whole-sign positions. Kendra support requires absence of that direction's Lalatagata condition; does not cancel unrelated restrictions."
    },
    "marriage_godhuli_window_match": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_godhuli_window_match",
      "verse": "Marriage 38",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 38",
        "printed_pages": [
          70,
          71
        ],
        "pdf_pages": [
          76,
          77
        ],
        "reading": "Evening Godhuli, 15 palas before and 15 after sunset according to Marathi gloss; stated historical activity scope and panchanga shuddhi; further adverse placements and exceptions separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "marriage",
      "kind": "martanda_bhava_component",
      "component": "godhuli_window",
      "note": "Exact supplied sunset ±1/240 model/UT day, half-open. Fixed 60-ghati day and 60-pala ghati reconstruction. Timing only, no marital eligibility or general waiver."
    },
    "marriage_godhuli_selected_scope_support": {
      "opt_in": true,
      "semantic": "muhurta-martanda.marriage_godhuli_selected_scope_support",
      "verse": "Marriage 38",
      "source": "https://vedicpupil.in/library/books/muhurta-martanda/chapter-4",
      "source_witness_id": "martanda_1897",
      "source_tier": "source_based_reconstruction",
      "printed_evidence": {
        "witness": "martanda_1897",
        "verse": "Marriage 38",
        "printed_pages": [
          70,
          71
        ],
        "pdf_pages": [
          76,
          77
        ],
        "reading": "Evening Godhuli, 15 palas before and 15 after sunset according to Marathi gloss; stated historical activity scope and panchanga shuddhi; further adverse placements and exceptions separate.",
        "review_status": "selected_printed_passage_checked",
        "full_edition_collation": false
      },
      "activity": "marriage",
      "kind": "martanda_bhava_component",
      "component": "godhuli_support",
      "note": "Active window plus independently attested applicable source scope and Panchanga shuddhi. No inference of historical social identity or other cancellation."
    }
  }
})
const manifest=C.manifest("muhurta-martanda","martanda","narayana-selected-digital",profile,["martandaNakshatraInterval","martandaLunation","martandaHouse","natalNakshatra","martandaDayNight","yogaTransit","housePolicy","janmaRashi","martandaIngress","martandaVedha","lunarMonth","martandaBhava","martandaMarsCombustion","martandaMoonRelief","martandaBeneficNature","martandaAssociatedMoonRelief","martandaMahapata","martandaLuminaryStrength","martandaVishaRelief","martandaShadvarga","martandaDignity","martandaJupiterMarriage","martandaThreadDignity","martandaTravelDignity","martandaJamitra","martandaKartari","martandaPancaka","sunrise","martandaNatalMarriage","martandaMarriage32","martandaGeometricHora","martandaTravelDirection","janmaRashi","housePolicy","martandaGodhuli"],"active")
const adapter={inputs:{...Object.fromEntries(['moon','mercury','venus','mars','jupiter'].map(body=>['house_'+body,(c,o)=>require('../muhurta-operators.cjs').relativeHouse(c,o,body)])),martanda_ingress_sign:(c,o)=>require('./martanda-events.cjs').ingressSign(c,o)},evaluate:({c,o,key,d,meta,out,diag})=>{
   if(['graha_own_or_exalted_sign','marriage_jupiter_natal_adverse','marriage_jupiter_natal_dignity_relief'].includes(d.component)){out.results[key]={...require('./martanda-dignity.cjs').evaluate(c,o,d),...meta};return true}
   if(['thread_dignity_support','travel_natal_dignity_support','jamitra_core_target','jamitra_core_relief'].includes(d.component)){out.results[key]={...require('./martanda-activity-dignity.cjs').evaluate(c,o,d),...meta};return true}
   if(['kartari_target','kartari_maha','kartari_relief'].includes(d.component)){out.results[key]={...require('./martanda-kartari.cjs').evaluate(c,o,d),...meta};return true}
   if(['pancaka_category','pancaka_context','pancaka_lagna_relief'].includes(d.component)){out.results[key]={...require('./martanda-pancaka.cjs').evaluate(c,o,d,profile.fields["day_night_muhurta"]),...meta};return true}
   if(['natal_eighth','natal_eighth_relief','praised_navamsa','final_navamsa','movable_navamsa'].includes(d.component)){out.results[key]={...require('./consolidated-martanda.cjs').evaluate(c,o,d),...meta};return true}
   if(['marriage32_shuddhi','marriage32_hora'].includes(d.component)){out.results[key]={...require('./martanda-marriage32.cjs').evaluate(c,o,d),...meta};return true}
   if(d.kind==='travel_direction_component'){out.results[key]={...require('./travel-direction.cjs').evaluate(c,o,d),...meta};return true}
   if(['godhuli_window','godhuli_support'].includes(d.component)){out.results[key]={...require('./martanda-godhuli.cjs').evaluate(c,o,d),...meta};return true}
   if(d.component==='marriage_lagna_shadvarga'){out.results[key]={...require('./martanda-shadvarga.cjs').evaluate(c,o,diag),...meta};return true}
   if(['marriage_visha_interval','marriage_visha_relief'].includes(d.component)){out.results[key]={...require('./martanda-visha-relief.cjs').evaluate(c,o,d,profile.fields.nakshatra_visha_interval,d.component==='marriage_visha_relief'),...meta};return true}
   if(d.kind==='martanda_bhava_component'){out.results[key]={...require('./martanda-bala.cjs').evaluate(c,o,d),...meta};return true}
   if(d.kind==='martanda_transit_vedha'||d.kind==='martanda_ingress_window'){const m=require('./martanda-events.cjs');out.results[key]={...(d.kind==='martanda_transit_vedha'?m.vedha(c,o,d):m.ingressWindow(c,o,d)),...meta};return true}
   if(d.kind==='martanda_day_night'){out.results[key]={...require('../martanda-intervals.cjs').dayNight(c,o,d),...meta};return true}
   if(d.kind==='martanda_house_math'){out.results[key]={...require('../martanda-house.cjs').evaluate(key,o),...meta};return true}
   if(d.kind==='martanda_visha_interval'){out.results[key]={...require('../martanda-intervals.cjs').visha(c,o,d),...meta};return true}
   if(d.kind==='martanda_lunation'){out.results[key]={...require('../martanda-intervals.cjs').lunation(c,o),...meta};return true}
   return false
 }}
module.exports={profile,manifest,adapter}
