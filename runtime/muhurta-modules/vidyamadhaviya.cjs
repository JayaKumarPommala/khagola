'use strict'
// Local witness profile; no other witness loaded.
const C=require('../muhurta-contracts.cjs')
const profile=C.freeze({
  "author": "Vidyāmādhava; commentary by Viṣṇubhaṭṭa",
  "edition": "Pramāṇa partial digital transcription of Shama Sastry edition; print collation pending",
  "source_tier": "digital_transcription_provisional",
  "sources": [
    "https://indike.org/pramana/in.astro.muhurta.nibandha.pracina.vidyamadhaviya"
  ],
  "fields": {
    "visa_triple": {
      "verse": "2.21",
      "kind": "triple",
      "input": "vara_tithi_nakshatra",
      "semantic": "visa_weekday_tithi_nakshatra",
      "weekdays": [
        [
          4,
          2
        ],
        [
          1,
          13
        ],
        [
          14,
          3
        ],
        [
          6,
          1
        ],
        [
          12,
          16
        ],
        [
          5,
          21
        ],
        [
          7,
          26
        ]
      ],
      "note": "Tuesday rākā means full moon (monthly tithi 15), not new moon; other tithis are within-pakṣa ordinals."
    },
    "yoga_families": {
      "verse": "2.15 passage following Viṣṭi discussion",
      "kind": "metadata",
      "value": [
        "nitya",
        "vara_tithi",
        "vara_nakshatra",
        "vara_nakshatra_tithi",
        "nakshatra_tithi",
        "rashi_tithi"
      ],
      "note": "Six named families in digitized text; tārā interpreted as star in these compounds; attribution of adjacent commentary requires printed collation."
    },
    "cancellation_rules": {
      "kind": "pending"
    },
    "pancaka": {
      "kind": "pending"
    }
  }
})
const manifest=C.manifest("vidyamadhaviya","vidyamadhaviya","shama-sastry-digital",profile,[],"reference")
const adapter={evaluate:({c,o,key,d,meta,out,jobs,get,missing})=>{
   if(d.kind==='triple'){
    const w=get('vara'),t=get('tithi30'),n=get('nakshatra')
    if(!w||!t||!n){out.results[key]=missing(meta,'weekday_tithi_nakshatra_required');return true}
    const [target,star]=d.weekdays[w[0]],allowed=w[0]===2?[14]:[target,target+15]
    const vals=[...new Set(t.flatMap(x=>n.map(y=>allowed.includes(x)&&y===star)))]
    jobs.push({key,meta,admitted:vals.map(Number),target:[1]});return true
   }
   return false
 }}
module.exports={profile,manifest,adapter}
