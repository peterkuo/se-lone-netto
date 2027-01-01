'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "se-lone-netto",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SE",
    "jurisdiction": "Sweden",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Skatteverket (Swedish Tax Agency) — Inkomstskattelagen (1999:1229) 63 kap. (Grundavdrag), 65 kap. 5 § (Statlig inkomstskatt 20% above Skiktgräns SEK 643,000 / Brytpunkt SEK 660,400 under age 66), & 67 kap. 7 § (2026 Jobbskatteavdrag max SEK 53,147 under age 66)",
    "officialUrl": "https://www.skatteverket.se/privat/skatter/beloppochprocent/2026.4.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Stockholm",
    "sources": [
      "Skatteverket — Belopp och procent 2026: Prisbasbelopp SEK 59,200, Skiktgräns SEK 643,000, Brytpunkt SEK 660,400 (under age 66), Statlig inkomstskatt 20% (https://www.skatteverket.se/privat/skatter/beloppochprocent/2026.4.html).",
      "Skatteverket — Jobbskatteavdrag 2026 (max SEK 53,147 under age 66 / SEK 37,313 from age 66) & Kommunal skattesats (https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattetabeller.4.18e1b10334ebe8bc80005221.html)."
    ],
    "exclusions": [
      "Applies to Swedish resident employees under age 66 (standard 2026 Inkomstskattelagen schedule; excludes age 66+ enhanced grundavdrag/jobbskatteavdrag and SINK 25% non-resident tax).",
      "Excludes capital income (inkomst av kapital), mortgage interest deductions (ränteavdrag), ROT/RUT tax credits, and Stockholm-specific funeral fee (0.070% vs national 0.292% average)."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt Swedish öre (SEK 1.00 = 100n; zero IEEE-754 floats) with HALF_UP rounding to nearest öre (SEK 0.01) and CEIL rounding to nearest SEK 100 for Grundavdrag per 63 kap. IL.",
      "Jobbskatteavdrag (under age 66) follows 67 kap. 7 § IL 2026 reinforced schedule and is explicitly capped at Skatteverket's 2026 statutory maximum of SEK 53,147.00/year (and never exceeds gross municipal tax).",
      "Monthly net pay conserves exact monthly arithmetic: netMonthlyOre = max(0, grossMonthlyOre - totalTaxMonthlyOre)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "se-lone-netto-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "se2026"
    }
  ],
  "format": {
    "currency": "SEK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualGrossSalarySek",
      "type": "money",
      "min": "0",
      "max": "6000000000",
      "default": "540000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalTaxRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "2800",
      "max": "3600",
      "default": "32.40",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "churchMember",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "includePublicServiceFee",
      "type": "enum",
      "options": [
        "true",
        "false"
      ],
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "includeFuneralFee",
      "type": "enum",
      "options": [
        "true",
        "false"
      ],
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualSalaryExchangeSek",
      "type": "money",
      "min": "0",
      "max": "1200000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "se2026": {
      "pbbOre": "5920000",
      "skiktgransOre": "64300000",
      "brytpunktUnder66Ore": "66040000",
      "maxJobbskatteavdragUnder66Ore": "5314700",
      "stateTaxRateBps": "2000",
      "publicServiceRateBps": "100",
      "publicServiceCapOre": "118400",
      "funeralFeeBps10": "292",
      "churchFeeBps": "103",
      "employerFeeBps": "3142",
      "gaT1Ore": "2504160",
      "gaT2Ore": "8820800",
      "gaT3Ore": "16102400",
      "gaT4Ore": "18352000",
      "gaPeakOre": "3966400",
      "gaFloorOre": "1734560",
      "gaStepOre": "10000",
      "jsaK1Ore": "5387200",
      "jsaK2Ore": "19180800",
      "jsaK3Ore": "47833600",
      "jsaC2Bps": "3874",
      "jsaB3Ore": "10732960",
      "jsaC3Bps": "2510",
      "jsaB4Ore": "17919840"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "twelve",
      "op": "const",
      "value": {
        "int": "12"
      }
    },
    {
      "id": "ten",
      "op": "const",
      "value": {
        "int": "10"
      }
    },
    {
      "id": "twenty",
      "op": "const",
      "value": {
        "int": "20"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "hundredThousand",
      "op": "const",
      "value": {
        "int": "100000"
      }
    },
    {
      "id": "exchangeExceedsGross",
      "op": "logic.gt",
      "args": [
        "$in.annualSalaryExchangeSek",
        "$in.annualGrossSalarySek"
      ]
    },
    {
      "id": "crossGuardDivisor",
      "op": "logic.if",
      "args": [
        "$n.exchangeExceedsGross",
        "$n.zero",
        "$n.one"
      ]
    },
    {
      "id": "crossFieldGuard",
      "op": "math.divRound",
      "args": [
        "$n.zero",
        "$n.crossGuardDivisor"
      ],
      "rounding": "HALF_UP",
      "errorField": "annualSalaryExchangeSek"
    },
    {
      "id": "taxableGrossRaw",
      "op": "math.sub",
      "args": [
        "$in.annualGrossSalarySek",
        "$in.annualSalaryExchangeSek"
      ]
    },
    {
      "id": "taxableGrossAnnualOre",
      "op": "math.add",
      "args": [
        "$n.taxableGrossRaw",
        "$n.crossFieldGuard"
      ]
    },
    {
      "id": "gaIsZero",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.zero"
      ]
    },
    {
      "id": "gaLeT1",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.gaT1Ore"
      ]
    },
    {
      "id": "gaLeT2",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.gaT2Ore"
      ]
    },
    {
      "id": "gaLeT3",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.gaT3Ore"
      ]
    },
    {
      "id": "gaLeT4",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.gaT4Ore"
      ]
    },
    {
      "id": "gaDiffT2",
      "op": "math.sub",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.gaT2Ore"
      ]
    },
    {
      "id": "gaStep3Add",
      "op": "math.mulDivRound",
      "args": [
        "$n.gaDiffT2",
        "$n.twenty",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gaRaw3",
      "op": "math.add",
      "args": [
        "$p.gaT1Ore",
        "$n.gaStep3Add"
      ]
    },
    {
      "id": "gaDiffT4",
      "op": "math.sub",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.gaT4Ore"
      ]
    },
    {
      "id": "gaStep5Sub",
      "op": "math.mulDivRound",
      "args": [
        "$n.gaDiffT4",
        "$n.ten",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gaPeakMinusSub",
      "op": "math.sub",
      "args": [
        "$p.gaPeakOre",
        "$n.gaStep5Sub"
      ]
    },
    {
      "id": "gaRaw5",
      "op": "math.max",
      "args": [
        "$p.gaFloorOre",
        "$n.gaPeakMinusSub"
      ]
    },
    {
      "id": "gaBranch45",
      "op": "logic.if",
      "args": [
        "$n.gaLeT4",
        "$p.gaPeakOre",
        "$n.gaRaw5"
      ]
    },
    {
      "id": "gaBranch345",
      "op": "logic.if",
      "args": [
        "$n.gaLeT3",
        "$n.gaRaw3",
        "$n.gaBranch45"
      ]
    },
    {
      "id": "gaRawPositive",
      "op": "logic.if",
      "args": [
        "$n.gaLeT2",
        "$p.gaT1Ore",
        "$n.gaBranch345"
      ]
    },
    {
      "id": "gaCeilUnits",
      "op": "math.divRound",
      "args": [
        "$n.gaRawPositive",
        "$p.gaStepOre"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "gaRounded100",
      "op": "math.mul",
      "args": [
        "$n.gaCeilUnits",
        "$p.gaStepOre"
      ]
    },
    {
      "id": "gaCapped",
      "op": "math.min",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.gaRounded100"
      ]
    },
    {
      "id": "gaNonZero",
      "op": "logic.if",
      "args": [
        "$n.gaLeT1",
        "$n.taxableGrossAnnualOre",
        "$n.gaCapped"
      ]
    },
    {
      "id": "grundavdragAnnualOre",
      "op": "logic.if",
      "args": [
        "$n.gaIsZero",
        "$n.zero",
        "$n.gaNonZero"
      ]
    },
    {
      "id": "beskattningsbarRaw",
      "op": "math.sub",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.grundavdragAnnualOre"
      ]
    },
    {
      "id": "beskattningsbarAnnualOre",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.beskattningsbarRaw"
      ]
    },
    {
      "id": "kommunalGrossAnnualOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.beskattningsbarAnnualOre",
        "$in.municipalTaxRatePct",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "jsaLeK1",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.jsaK1Ore"
      ]
    },
    {
      "id": "jsaLeK2",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.jsaK2Ore"
      ]
    },
    {
      "id": "jsaLeK3",
      "op": "logic.lte",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.jsaK3Ore"
      ]
    },
    {
      "id": "jsaDiffK1",
      "op": "math.sub",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.jsaK1Ore"
      ]
    },
    {
      "id": "jsaPart2",
      "op": "math.mulDivRound",
      "args": [
        "$n.jsaDiffK1",
        "$p.jsaC2Bps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "jsaGross2",
      "op": "math.add",
      "args": [
        "$p.jsaK1Ore",
        "$n.jsaPart2"
      ]
    },
    {
      "id": "jsaBase2",
      "op": "math.sub",
      "args": [
        "$n.jsaGross2",
        "$n.grundavdragAnnualOre"
      ]
    },
    {
      "id": "jsaDiffK2",
      "op": "math.sub",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.jsaK2Ore"
      ]
    },
    {
      "id": "jsaPart3",
      "op": "math.mulDivRound",
      "args": [
        "$n.jsaDiffK2",
        "$p.jsaC3Bps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "jsaGross3",
      "op": "math.add",
      "args": [
        "$p.jsaB3Ore",
        "$n.jsaPart3"
      ]
    },
    {
      "id": "jsaBase3",
      "op": "math.sub",
      "args": [
        "$n.jsaGross3",
        "$n.grundavdragAnnualOre"
      ]
    },
    {
      "id": "jsaBase4",
      "op": "math.sub",
      "args": [
        "$p.jsaB4Ore",
        "$n.grundavdragAnnualOre"
      ]
    },
    {
      "id": "jsaBranch34",
      "op": "logic.if",
      "args": [
        "$n.jsaLeK3",
        "$n.jsaBase3",
        "$n.jsaBase4"
      ]
    },
    {
      "id": "jsaBranch234",
      "op": "logic.if",
      "args": [
        "$n.jsaLeK2",
        "$n.jsaBase2",
        "$n.jsaBranch34"
      ]
    },
    {
      "id": "jsaBaseRaw",
      "op": "logic.if",
      "args": [
        "$n.jsaLeK1",
        "$n.beskattningsbarAnnualOre",
        "$n.jsaBranch234"
      ]
    },
    {
      "id": "jsaBasePos",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.jsaBaseRaw"
      ]
    },
    {
      "id": "jsaRawCreditOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.jsaBasePos",
        "$in.municipalTaxRatePct",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "jsaCappedByStatutoryMax",
      "op": "math.min",
      "args": [
        "$n.jsaRawCreditOre",
        "$p.maxJobbskatteavdragUnder66Ore"
      ]
    },
    {
      "id": "jobbskatteavdragAnnualOre",
      "op": "math.min",
      "args": [
        "$n.jsaCappedByStatutoryMax",
        "$n.kommunalGrossAnnualOre"
      ]
    },
    {
      "id": "jsaRawExceedsMax",
      "op": "logic.gt",
      "args": [
        "$n.jsaRawCreditOre",
        "$p.maxJobbskatteavdragUnder66Ore"
      ]
    },
    {
      "id": "kommunalCoversMax",
      "op": "logic.gte",
      "args": [
        "$n.kommunalGrossAnnualOre",
        "$p.maxJobbskatteavdragUnder66Ore"
      ]
    },
    {
      "id": "isJobbskatteavdragCapped",
      "op": "logic.and",
      "args": [
        "$n.jsaRawExceedsMax",
        "$n.kommunalCoversMax"
      ]
    },
    {
      "id": "kommunalNetRaw",
      "op": "math.sub",
      "args": [
        "$n.kommunalGrossAnnualOre",
        "$n.jobbskatteavdragAnnualOre"
      ]
    },
    {
      "id": "kommunalNetAnnualOre",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.kommunalNetRaw"
      ]
    },
    {
      "id": "aboveBrytpunkt",
      "op": "logic.gt",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.brytpunktUnder66Ore"
      ]
    },
    {
      "id": "taxableAboveSkiktRaw",
      "op": "math.sub",
      "args": [
        "$n.beskattningsbarAnnualOre",
        "$p.skiktgransOre"
      ]
    },
    {
      "id": "taxableAboveSkiktOre",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.taxableAboveSkiktRaw"
      ]
    },
    {
      "id": "stateTaxAnnualOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableAboveSkiktOre",
        "$p.stateTaxRateBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isPublicServiceOn",
      "op": "logic.eq",
      "args": [
        "$in.includePublicServiceFee",
        "true"
      ]
    },
    {
      "id": "publicServiceRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.beskattningsbarAnnualOre",
        "$p.publicServiceRateBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "publicServiceCapped",
      "op": "math.min",
      "args": [
        "$n.publicServiceRaw",
        "$p.publicServiceCapOre"
      ]
    },
    {
      "id": "publicServiceAnnualOre",
      "op": "logic.if",
      "args": [
        "$n.isPublicServiceOn",
        "$n.publicServiceCapped",
        "$n.zero"
      ]
    },
    {
      "id": "isFuneralOn",
      "op": "logic.eq",
      "args": [
        "$in.includeFuneralFee",
        "true"
      ]
    },
    {
      "id": "funeralRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.beskattningsbarAnnualOre",
        "$p.funeralFeeBps10",
        "$n.hundredThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "funeralFeeAnnualOre",
      "op": "logic.if",
      "args": [
        "$n.isFuneralOn",
        "$n.funeralRaw",
        "$n.zero"
      ]
    },
    {
      "id": "isChurchOn",
      "op": "logic.eq",
      "args": [
        "$in.churchMember",
        "true"
      ]
    },
    {
      "id": "churchRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.beskattningsbarAnnualOre",
        "$p.churchFeeBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "churchFeeAnnualOre",
      "op": "logic.if",
      "args": [
        "$n.isChurchOn",
        "$n.churchRaw",
        "$n.zero"
      ]
    },
    {
      "id": "taxSum1",
      "op": "math.add",
      "args": [
        "$n.kommunalNetAnnualOre",
        "$n.stateTaxAnnualOre"
      ]
    },
    {
      "id": "taxSum2",
      "op": "math.add",
      "args": [
        "$n.publicServiceAnnualOre",
        "$n.funeralFeeAnnualOre"
      ]
    },
    {
      "id": "taxSum3",
      "op": "math.add",
      "args": [
        "$n.taxSum2",
        "$n.churchFeeAnnualOre"
      ]
    },
    {
      "id": "totalTaxAnnualOre",
      "op": "math.add",
      "args": [
        "$n.taxSum1",
        "$n.taxSum3"
      ]
    },
    {
      "id": "netAnnualRaw",
      "op": "math.sub",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.totalTaxAnnualOre"
      ]
    },
    {
      "id": "netAnnualOre",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.netAnnualRaw"
      ]
    },
    {
      "id": "grossMonthlyOre",
      "op": "math.divRound",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTaxMonthlyOre",
      "op": "math.divRound",
      "args": [
        "$n.totalTaxAnnualOre",
        "$n.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netMonthlyRaw",
      "op": "math.sub",
      "args": [
        "$n.grossMonthlyOre",
        "$n.totalTaxMonthlyOre"
      ]
    },
    {
      "id": "netMonthlyOre",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.netMonthlyRaw"
      ]
    },
    {
      "id": "stateTaxMonthlyOre",
      "op": "math.divRound",
      "args": [
        "$n.stateTaxAnnualOre",
        "$n.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasPositiveGross",
      "op": "logic.gt",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.zero"
      ]
    },
    {
      "id": "effRateDenom",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$n.taxableGrossAnnualOre",
        "$n.one"
      ]
    },
    {
      "id": "effRateCalc",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxAnnualOre",
        "$n.tenThousand",
        "$n.effRateDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveTaxBps",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$n.effRateCalc",
        "$n.zero"
      ]
    },
    {
      "id": "employerFeeAnnualOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$p.employerFeeBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employerTotalAnnualOre",
      "op": "math.add",
      "args": [
        "$n.taxableGrossAnnualOre",
        "$n.employerFeeAnnualOre"
      ]
    },
    {
      "id": "skiktgrans2026Ore",
      "op": "math.add",
      "args": [
        "$p.skiktgransOre",
        "$n.zero"
      ]
    },
    {
      "id": "brytpunkt2026Ore",
      "op": "math.add",
      "args": [
        "$p.brytpunktUnder66Ore",
        "$n.zero"
      ]
    },
    {
      "id": "maxJobbskatteavdragUnder66Ore",
      "op": "math.add",
      "args": [
        "$p.maxJobbskatteavdragUnder66Ore",
        "$n.zero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "netMonthlyOre",
      "ref": "$n.netMonthlyOre",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "netAnnualOre",
      "ref": "$n.netAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "grossMonthlyOre",
      "ref": "$n.grossMonthlyOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "taxableGrossAnnualOre",
      "ref": "$n.taxableGrossAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "grundavdragAnnualOre",
      "ref": "$n.grundavdragAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "beskattningsbarAnnualOre",
      "ref": "$n.beskattningsbarAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "kommunalGrossAnnualOre",
      "ref": "$n.kommunalGrossAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "jobbskatteavdragAnnualOre",
      "ref": "$n.jobbskatteavdragAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isJobbskatteavdragCapped",
      "ref": "$n.isJobbskatteavdragCapped",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "kommunalNetAnnualOre",
      "ref": "$n.kommunalNetAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "aboveBrytpunkt",
      "ref": "$n.aboveBrytpunkt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "stateTaxAnnualOre",
      "ref": "$n.stateTaxAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "stateTaxMonthlyOre",
      "ref": "$n.stateTaxMonthlyOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "publicServiceAnnualOre",
      "ref": "$n.publicServiceAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "funeralFeeAnnualOre",
      "ref": "$n.funeralFeeAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "churchFeeAnnualOre",
      "ref": "$n.churchFeeAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalTaxAnnualOre",
      "ref": "$n.totalTaxAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalTaxMonthlyOre",
      "ref": "$n.totalTaxMonthlyOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveTaxBps",
      "ref": "$n.effectiveTaxBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "employerFeeAnnualOre",
      "ref": "$n.employerFeeAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "employerTotalAnnualOre",
      "ref": "$n.employerTotalAnnualOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "skiktgrans2026Ore",
      "ref": "$n.skiktgrans2026Ore",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "brytpunkt2026Ore",
      "ref": "$n.brytpunkt2026Ore",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maxJobbskatteavdragUnder66Ore",
      "ref": "$n.maxJobbskatteavdragUnder66Ore",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netMonthlyOre",
          "totalTaxMonthlyOre",
          "stateTaxAnnualOre",
          "netAnnualOre"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "O01",
      "O02",
      "O03",
      "O04",
      "O05",
      "O06",
      "O07",
      "O08",
      "O09",
      "O10",
      "O11",
      "O12",
      "O13",
      "O14",
      "O15",
      "O16",
      "O17",
      "O18",
      "O19",
      "O20",
      "O21",
      "O22",
      "O23",
      "O24",
      "O25",
      "O26",
      "O27",
      "O28",
      "O29",
      "O30",
      "O31",
      "O32",
      "O33",
      "O34"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
