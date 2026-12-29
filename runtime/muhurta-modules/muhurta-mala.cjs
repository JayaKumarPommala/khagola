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
    "https://www.academia.edu/9326159/A_Comparison_of_Puranic_and_Other_Number_Representation_Systes"
  ],
  "fields": {
    "activity_rules": {
      "kind": "pending"
    },
    "calendar_rules": {
      "kind": "pending"
    },
    "cancellation_rules": {
      "kind": "pending"
    },
    "nakshatra_rules": {
      "kind": "pending"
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
    }
  }
})
const manifest=C.manifest("muhurta-mala","mala","raghunatha-selected-catalog",profile,["malaNumerals"],"active")
const adapter={evaluate:({o,d,meta,out,key,p})=>{if(d.kind==='mala_word_numeral'||d.kind==='mala_digit_sequence'){out.results[key]={...require('../mala-numerals.cjs').evaluate(key,o,p),...meta};return true}return false}}
module.exports={profile,manifest,adapter}
