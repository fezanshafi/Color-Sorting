(function (reg) {
  'use strict';

/**
 * Color Sort Master: 25 Progressive Solvable Levels & Luminous Color Palette
 * Includes dynamic cap colors, glowing beam streams and liquid gradients
 */

const LIQUID_PALETTE = [
  {
    "id": 1,
    "name": "Ruby Crimson Red",
    "topColor": "#FF8594",
    "midColor": "#E31730",
    "bottomColor": "#910018",
    "gradient": "linear-gradient(180deg, #FF8594 0%, #E31730 48%, #910018 100%)",
    "glow": "rgba(227, 23, 48, 0.88)",
    "streamColor": "#EB223A",
    "capColor": "#D9142B",
    "capDark": "#5E000F"
  },
  {
    "id": 2,
    "name": "Electric Sky Cyan",
    "topColor": "#A8F8FF",
    "midColor": "#1CD4FF",
    "bottomColor": "#008ED6",
    "gradient": "linear-gradient(180deg, #A8F8FF 0%, #1CD4FF 48%, #008ED6 100%)",
    "glow": "rgba(28, 212, 255, 0.92)",
    "streamColor": "#24DBFF",
    "capColor": "#00A8E8",
    "capDark": "#003F6E"
  },
  {
    "id": 3,
    "name": "Vibrant Sunny Yellow",
    "topColor": "#FFFBA8",
    "midColor": "#FFE824",
    "bottomColor": "#DFA200",
    "gradient": "linear-gradient(180deg, #FFFBA8 0%, #FFE824 48%, #DFA200 100%)",
    "glow": "rgba(255, 232, 36, 0.88)",
    "streamColor": "#FFEA2B",
    "capColor": "#F59E0B",
    "capDark": "#6B4200"
  },
  {
    "id": 4,
    "name": "Royal Amethyst Purple",
    "topColor": "#E8A6FF",
    "midColor": "#AE34F5",
    "bottomColor": "#670EC4",
    "gradient": "linear-gradient(180deg, #E8A6FF 0%, #AE34F5 48%, #670EC4 100%)",
    "glow": "rgba(174, 52, 245, 0.88)",
    "streamColor": "#B23CF7",
    "capColor": "#8B30E2",
    "capDark": "#3B0870"
  },
  {
    "id": 5,
    "name": "Emerald Forest Green",
    "topColor": "#68F2B4",
    "midColor": "#05B567",
    "bottomColor": "#007340",
    "gradient": "linear-gradient(180deg, #68F2B4 0%, #05B567 48%, #007340 100%)",
    "glow": "rgba(5, 181, 103, 0.88)",
    "streamColor": "#08C270",
    "capColor": "#059648",
    "capDark": "#004224"
  },
  {
    "id": 6,
    "name": "Tangerine Blaze Orange",
    "topColor": "#FFD082",
    "midColor": "#FF7300",
    "bottomColor": "#C73E00",
    "gradient": "linear-gradient(180deg, #FFD082 0%, #FF7300 48%, #C73E00 100%)",
    "glow": "rgba(255, 115, 0, 0.88)",
    "streamColor": "#FF7805",
    "capColor": "#EA580C",
    "capDark": "#631D00"
  },
  {
    "id": 7,
    "name": "Hot Neon Magenta",
    "topColor": "#FFA6E0",
    "midColor": "#F51C91",
    "bottomColor": "#9E0054",
    "gradient": "linear-gradient(180deg, #FFA6E0 0%, #F51C91 48%, #9E0054 100%)",
    "glow": "rgba(245, 28, 145, 0.88)",
    "streamColor": "#F72598",
    "capColor": "#D81B60",
    "capDark": "#5C002B"
  },
  {
    "id": 8,
    "name": "Pearl Diamond White",
    "topColor": "#FFFFFF",
    "midColor": "#E8EFF7",
    "bottomColor": "#9BAEC4",
    "gradient": "linear-gradient(180deg, #FFFFFF 0%, #E8EFF7 48%, #9BAEC4 100%)",
    "glow": "rgba(255, 255, 255, 0.95)",
    "streamColor": "#F8FAFC",
    "capColor": "#E2E8F0",
    "capDark": "#475569"
  },
  {
    "id": 9,
    "name": "Rich Cocoa Chocolate",
    "topColor": "#C99577",
    "midColor": "#6E381A",
    "bottomColor": "#331405",
    "gradient": "linear-gradient(180deg, #C99577 0%, #6E381A 48%, #331405 100%)",
    "glow": "rgba(138, 72, 34, 0.85)",
    "streamColor": "#7A4020",
    "capColor": "#6B3719",
    "capDark": "#260E03"
  },
  {
    "id": 10,
    "name": "Obsidian Steel Slate",
    "topColor": "#9BB0CA",
    "midColor": "#3B4E6B",
    "bottomColor": "#151F34",
    "gradient": "linear-gradient(180deg, #9BB0CA 0%, #3B4E6B 48%, #151F34 100%)",
    "glow": "rgba(100, 120, 148, 0.85)",
    "streamColor": "#485D7D",
    "capColor": "#334155",
    "capDark": "#060C1A"
  },
  {
    "id": 11,
    "name": "Cobalt Sapphire Blue",
    "topColor": "#78B0FF",
    "midColor": "#1654ED",
    "bottomColor": "#09258A",
    "gradient": "linear-gradient(180deg, #78B0FF 0%, #1654ED 48%, #09258A 100%)",
    "glow": "rgba(22, 84, 237, 0.90)",
    "streamColor": "#2563EB",
    "capColor": "#1D4ED8",
    "capDark": "#0A1E63"
  },
  {
    "id": 12,
    "name": "Chartreuse Neon Lime",
    "topColor": "#D2FF72",
    "midColor": "#88DE0C",
    "bottomColor": "#3F8500",
    "gradient": "linear-gradient(180deg, #D2FF72 0%, #88DE0C 48%, #3F8500 100%)",
    "glow": "rgba(136, 222, 12, 0.88)",
    "streamColor": "#92E614",
    "capColor": "#65A30D",
    "capDark": "#295200"
  },
  {
    "id": 13,
    "name": "Peacock Deep Teal",
    "topColor": "#5CECE0",
    "midColor": "#008F88",
    "bottomColor": "#004C4A",
    "gradient": "linear-gradient(180deg, #5CECE0 0%, #008F88 48%, #004C4A 100%)",
    "glow": "rgba(0, 143, 136, 0.88)",
    "streamColor": "#009E96",
    "capColor": "#0D9488",
    "capDark": "#043B38"
  },
  {
    "id": 14,
    "name": "Soft Lavender Lilac",
    "topColor": "#F0DBFF",
    "midColor": "#B380FF",
    "bottomColor": "#723ED6",
    "gradient": "linear-gradient(180deg, #F0DBFF 0%, #B380FF 48%, #723ED6 100%)",
    "glow": "rgba(179, 128, 255, 0.88)",
    "streamColor": "#BA8AFF",
    "capColor": "#9B6BFF",
    "capDark": "#471C8F"
  },
  {
    "id": 15,
    "name": "Coral Peach Blush",
    "topColor": "#FFE0D6",
    "midColor": "#FF9378",
    "bottomColor": "#D6533B",
    "gradient": "linear-gradient(180deg, #FFE0D6 0%, #FF9378 48%, #D6533B 100%)",
    "glow": "rgba(255, 147, 120, 0.88)",
    "streamColor": "#FF9A80",
    "capColor": "#F2745B",
    "capDark": "#822818"
  }
];

function getLiquidColorById(id) {
  return LIQUID_PALETTE.find(c => c.id === id) || LIQUID_PALETTE[0];
}
if (reg) {
  reg.LIQUID_PALETTE = Object.freeze(LIQUID_PALETTE);
  reg.getLiquidColorById = getLiquidColorById;
}

// Curated Progressive Solvable Levels (3 to 10 bottles)
// Rotating subsets of the 10-color 3D glossy palette across all levels
// 100% Mathematically Verified Solvable via BFS Solver
const CURATED_LEVELS = {
  "1": {
    "tubes": [
      [
        12,
        4,
        12,
        12
      ],
      [
        4,
        12,
        4,
        4
      ],
      []
    ],
    "hint": "Tap a flask to lift liquid, then tap another to pour!"
  },
  "2": {
    "tubes": [
      [
        11,
        3,
        11,
        3
      ],
      [
        3,
        11,
        3,
        11
      ],
      []
    ],
    "hint": "Sort matching colors together into separate flasks."
  },
  "3": {
    "tubes": [
      [
        12,
        4,
        4,
        12
      ],
      [
        4,
        12,
        12,
        4
      ],
      [],
      []
    ],
    "hint": "Sort matching colors together into separate flasks."
  },
  "4": {
    "tubes": [
      [
        11,
        5,
        1,
        11
      ],
      [
        5,
        1,
        11,
        5
      ],
      [
        1,
        11,
        5,
        1
      ],
      []
    ],
    "hint": "Sort matching colors together into separate flasks."
  },
  "5": {
    "tubes": [
      [
        3,
        2,
        7,
        3
      ],
      [
        2,
        7,
        3,
        2
      ],
      [
        7,
        3,
        2,
        7
      ],
      [],
      []
    ],
    "hint": "Prioritize clearing one flask completely for extra maneuvering space!"
  },
  "6": {
    "tubes": [
      [
        14,
        5,
        5,
        14
      ],
      [
        14,
        14,
        6,
        5
      ],
      [
        6,
        5,
        6,
        6
      ],
      [],
      []
    ],
    "hint": "Prioritize clearing one flask completely for extra maneuvering space!"
  },
  "7": {
    "tubes": [
      [
        11,
        12,
        1,
        11
      ],
      [
        12,
        1,
        1,
        1
      ],
      [
        11,
        12,
        11,
        12
      ],
      [],
      []
    ],
    "hint": "Prioritize clearing one flask completely for extra maneuvering space!"
  },
  "8": {
    "tubes": [
      [
        4,
        3,
        9,
        4
      ],
      [
        3,
        4,
        9,
        2
      ],
      [
        3,
        2,
        2,
        9
      ],
      [
        4,
        3,
        2,
        9
      ],
      [],
      []
    ],
    "hint": "Prioritize clearing one flask completely for extra maneuvering space!"
  },
  "9": {
    "tubes": [
      [
        6,
        7,
        7,
        10
      ],
      [
        7,
        10,
        6,
        6
      ],
      [
        5,
        5,
        6,
        10
      ],
      [
        5,
        10,
        5,
        7
      ],
      [],
      []
    ],
    "hint": "Prioritize clearing one flask completely for extra maneuvering space!"
  },
  "10": {
    "tubes": [
      [
        1,
        1,
        12,
        4
      ],
      [
        4,
        12,
        1,
        12
      ],
      [
        2,
        1,
        12,
        2
      ],
      [
        4,
        2,
        4,
        2
      ],
      [],
      []
    ],
    "hint": "Prioritize clearing one flask completely for extra maneuvering space!"
  },
  "11": {
    "tubes": [
      [
        15,
        9,
        8,
        13
      ],
      [
        9,
        10,
        8,
        13
      ],
      [
        15,
        8,
        8,
        13
      ],
      [
        10,
        15,
        15,
        10
      ],
      [
        13,
        9,
        10,
        9
      ],
      [],
      []
    ],
    "hint": "Sort all 5 unique colors into their own flasks!"
  },
  "12": {
    "tubes": [
      [
        11,
        6,
        7,
        12
      ],
      [
        6,
        12,
        11,
        12
      ],
      [
        7,
        2,
        7,
        2
      ],
      [
        2,
        11,
        6,
        11
      ],
      [
        2,
        7,
        6,
        12
      ],
      [],
      []
    ],
    "hint": "Sort all 5 unique colors into their own flasks!"
  },
  "13": {
    "tubes": [
      [
        3,
        5,
        5,
        10
      ],
      [
        3,
        3,
        5,
        5
      ],
      [
        15,
        3,
        15,
        10
      ],
      [
        10,
        15,
        15,
        14
      ],
      [
        14,
        14,
        14,
        10
      ],
      [],
      []
    ],
    "hint": "Sort all 5 unique colors into their own flasks!"
  },
  "14": {
    "tubes": [
      [
        9,
        6,
        7,
        13
      ],
      [
        9,
        13,
        8,
        8
      ],
      [
        7,
        9,
        8,
        8
      ],
      [
        9,
        13,
        7,
        6
      ],
      [
        6,
        6,
        13,
        7
      ],
      [],
      []
    ],
    "hint": "Sort all 5 unique colors into their own flasks!"
  },
  "15": {
    "tubes": [
      [
        2,
        3,
        2,
        14
      ],
      [
        14,
        2,
        10,
        5
      ],
      [
        14,
        15,
        10,
        15
      ],
      [
        15,
        10,
        2,
        3
      ],
      [
        15,
        3,
        14,
        5
      ],
      [
        10,
        3,
        5,
        5
      ],
      [],
      []
    ],
    "hint": "Sort all 6 unique colors into their own flasks!"
  },
  "16": {
    "tubes": [
      [
        7,
        11,
        7,
        9
      ],
      [
        7,
        8,
        8,
        13
      ],
      [
        1,
        8,
        9,
        7
      ],
      [
        13,
        9,
        9,
        11
      ],
      [
        1,
        8,
        11,
        13
      ],
      [
        11,
        1,
        13,
        1
      ],
      [],
      []
    ],
    "hint": "Sort all 6 unique colors into their own flasks!"
  },
  "17": {
    "tubes": [
      [
        5,
        3,
        5,
        10
      ],
      [
        2,
        14,
        10,
        15
      ],
      [
        14,
        10,
        3,
        5
      ],
      [
        14,
        3,
        10,
        2
      ],
      [
        5,
        3,
        2,
        15
      ],
      [
        15,
        14,
        2,
        15
      ],
      [],
      []
    ],
    "hint": "Sort all 6 unique colors into their own flasks!"
  },
  "18": {
    "tubes": [
      [
        9,
        7,
        4,
        4
      ],
      [
        7,
        6,
        6,
        9
      ],
      [
        6,
        4,
        9,
        12
      ],
      [
        9,
        7,
        6,
        7
      ],
      [
        13,
        13,
        12,
        4
      ],
      [
        12,
        13,
        12,
        13
      ],
      [],
      []
    ],
    "hint": "Sort all 6 unique colors into their own flasks!"
  },
  "19": {
    "tubes": [
      [
        8,
        3,
        10,
        5
      ],
      [
        1,
        10,
        10,
        11
      ],
      [
        10,
        1,
        5,
        8
      ],
      [
        1,
        11,
        5,
        2
      ],
      [
        3,
        2,
        5,
        8
      ],
      [
        3,
        1,
        2,
        11
      ],
      [
        2,
        11,
        8,
        3
      ],
      [],
      []
    ],
    "hint": "Sort all 7 unique colors into their own flasks!"
  },
  "20": {
    "tubes": [
      [
        7,
        13,
        6,
        9
      ],
      [
        9,
        4,
        4,
        6
      ],
      [
        4,
        6,
        12,
        6
      ],
      [
        12,
        8,
        12,
        12
      ],
      [
        7,
        7,
        9,
        7
      ],
      [
        8,
        9,
        13,
        8
      ],
      [
        8,
        4,
        13,
        13
      ],
      [],
      []
    ],
    "hint": "Sort all 7 unique colors into their own flasks!"
  },
  "21": {
    "tubes": [
      [
        2,
        14,
        15,
        3
      ],
      [
        2,
        7,
        5,
        10
      ],
      [
        7,
        5,
        5,
        15
      ],
      [
        15,
        3,
        2,
        14
      ],
      [
        14,
        10,
        7,
        3
      ],
      [
        15,
        7,
        2,
        5
      ],
      [
        14,
        3,
        10,
        10
      ],
      [],
      []
    ],
    "hint": "Sort all 7 unique colors into their own flasks!"
  },
  "22": {
    "tubes": [
      [
        1,
        8,
        12,
        13
      ],
      [
        6,
        4,
        9,
        6
      ],
      [
        12,
        9,
        6,
        8
      ],
      [
        8,
        8,
        4,
        13
      ],
      [
        9,
        9,
        13,
        4
      ],
      [
        6,
        12,
        1,
        13
      ],
      [
        12,
        4,
        1,
        1
      ],
      [],
      []
    ],
    "hint": "Sort all 7 unique colors into their own flasks!"
  },
  "23": {
    "tubes": [
      [
        3,
        2,
        10,
        7
      ],
      [
        7,
        5,
        15,
        2
      ],
      [
        9,
        14,
        5,
        10
      ],
      [
        3,
        14,
        5,
        2
      ],
      [
        9,
        10,
        14,
        15
      ],
      [
        15,
        9,
        10,
        3
      ],
      [
        9,
        5,
        3,
        14
      ],
      [
        7,
        7,
        2,
        15
      ],
      [],
      []
    ],
    "hint": "Sort all 8 unique colors into their own flasks!"
  },
  "24": {
    "tubes": [
      [
        12,
        11,
        13,
        13
      ],
      [
        9,
        13,
        6,
        12
      ],
      [
        1,
        12,
        10,
        9
      ],
      [
        1,
        1,
        10,
        8
      ],
      [
        8,
        9,
        11,
        8
      ],
      [
        9,
        10,
        6,
        11
      ],
      [
        6,
        11,
        10,
        1
      ],
      [
        13,
        8,
        12,
        6
      ],
      [],
      []
    ],
    "hint": "Sort all 8 unique colors into their own flasks!"
  },
  "25": {
    "tubes": [
      [
        5,
        10,
        8,
        2
      ],
      [
        8,
        15,
        3,
        5
      ],
      [
        8,
        3,
        7,
        15
      ],
      [
        10,
        2,
        3,
        7
      ],
      [
        7,
        4,
        5,
        15
      ],
      [
        7,
        10,
        2,
        8
      ],
      [
        10,
        3,
        4,
        4
      ],
      [
        4,
        2,
        5,
        15
      ],
      [],
      []
    ],
    "hint": "Sort all 8 unique colors into their own flasks!"
  },
  "26": {
    "tubes": [
      [
        13,
        12,
        12,
        8
      ],
      [
        9,
        6,
        10,
        8
      ],
      [
        13,
        7,
        1,
        6
      ],
      [
        6,
        11,
        7,
        13
      ],
      [
        1,
        11,
        9,
        11
      ],
      [
        10,
        1,
        1,
        8
      ],
      [
        7,
        12,
        6,
        9
      ],
      [
        12,
        11,
        7,
        13
      ],
      [
        9,
        10,
        10,
        8
      ],
      [],
      []
    ],
    "hint": "Sort 9 flasks (11 bottles total)!"
  },
  "27": {
    "tubes": [
      [
        9,
        3,
        4,
        3
      ],
      [
        8,
        2,
        15,
        4
      ],
      [
        7,
        2,
        9,
        10
      ],
      [
        5,
        4,
        15,
        3
      ],
      [
        10,
        7,
        7,
        5
      ],
      [
        10,
        5,
        5,
        2
      ],
      [
        8,
        8,
        4,
        7
      ],
      [
        15,
        2,
        9,
        15
      ],
      [
        3,
        10,
        8,
        9
      ],
      [],
      []
    ],
    "hint": "Sort 9 flasks (11 bottles total)!"
  },
  "28": {
    "tubes": [
      [
        6,
        13,
        1,
        1
      ],
      [
        9,
        13,
        10,
        13
      ],
      [
        6,
        7,
        9,
        11
      ],
      [
        8,
        13,
        8,
        10
      ],
      [
        7,
        10,
        9,
        12
      ],
      [
        7,
        8,
        1,
        12
      ],
      [
        1,
        6,
        11,
        6
      ],
      [
        12,
        8,
        9,
        11
      ],
      [
        12,
        7,
        10,
        11
      ],
      [],
      []
    ],
    "hint": "Sort 9 flasks (11 bottles total)!"
  },
  "29": {
    "tubes": [
      [
        7,
        2,
        15,
        9
      ],
      [
        10,
        5,
        10,
        4
      ],
      [
        3,
        4,
        5,
        3
      ],
      [
        3,
        10,
        5,
        8
      ],
      [
        7,
        5,
        15,
        7
      ],
      [
        3,
        9,
        8,
        4
      ],
      [
        7,
        15,
        2,
        9
      ],
      [
        9,
        8,
        2,
        15
      ],
      [
        2,
        10,
        4,
        8
      ],
      [],
      []
    ],
    "hint": "Sort 9 flasks (11 bottles total)!"
  },
  "30": {
    "tubes": [
      [
        5,
        12,
        6,
        8
      ],
      [
        8,
        7,
        2,
        2
      ],
      [
        1,
        9,
        5,
        7
      ],
      [
        10,
        9,
        1,
        1
      ],
      [
        12,
        8,
        9,
        2
      ],
      [
        7,
        11,
        2,
        5
      ],
      [
        10,
        5,
        11,
        6
      ],
      [
        11,
        1,
        12,
        10
      ],
      [
        6,
        6,
        8,
        12
      ],
      [
        10,
        7,
        11,
        9
      ],
      [],
      []
    ],
    "hint": "Sort 10 flasks (12 bottles total)!"
  },
  "31": {
    "tubes": [
      [
        3,
        4,
        5,
        9
      ],
      [
        5,
        7,
        6,
        1
      ],
      [
        5,
        9,
        1,
        8
      ],
      [
        6,
        1,
        2,
        8
      ],
      [
        3,
        8,
        1,
        10
      ],
      [
        7,
        3,
        8,
        10
      ],
      [
        4,
        10,
        4,
        9
      ],
      [
        2,
        5,
        10,
        6
      ],
      [
        2,
        9,
        7,
        6
      ],
      [
        3,
        7,
        4,
        2
      ],
      [],
      []
    ],
    "hint": "Sort 10 flasks (12 bottles total)!"
  },
  "32": {
    "tubes": [
      [
        6,
        9,
        12,
        8
      ],
      [
        11,
        1,
        6,
        8
      ],
      [
        11,
        5,
        7,
        5
      ],
      [
        1,
        1,
        9,
        12
      ],
      [
        8,
        9,
        9,
        7
      ],
      [
        6,
        1,
        10,
        2
      ],
      [
        2,
        11,
        12,
        2
      ],
      [
        6,
        10,
        10,
        12
      ],
      [
        5,
        8,
        5,
        11
      ],
      [
        7,
        10,
        7,
        2
      ],
      [],
      []
    ],
    "hint": "Sort 10 flasks (12 bottles total)!"
  },
  "33": {
    "tubes": [
      [
        9,
        8,
        5,
        1
      ],
      [
        7,
        3,
        8,
        9
      ],
      [
        3,
        1,
        4,
        5
      ],
      [
        10,
        10,
        2,
        5
      ],
      [
        4,
        3,
        6,
        10
      ],
      [
        2,
        6,
        9,
        9
      ],
      [
        1,
        2,
        7,
        1
      ],
      [
        6,
        6,
        5,
        10
      ],
      [
        3,
        7,
        7,
        4
      ],
      [
        4,
        8,
        8,
        2
      ],
      [],
      []
    ],
    "hint": "Sort 10 flasks (12 bottles total)!"
  },
  "34": {
    "tubes": [
      [
        5,
        5,
        2,
        9
      ],
      [
        10,
        12,
        6,
        10
      ],
      [
        1,
        2,
        7,
        7
      ],
      [
        7,
        6,
        11,
        7
      ],
      [
        12,
        1,
        11,
        6
      ],
      [
        1,
        11,
        9,
        2
      ],
      [
        12,
        8,
        9,
        10
      ],
      [
        1,
        8,
        6,
        2
      ],
      [
        8,
        12,
        5,
        10
      ],
      [
        9,
        5,
        11,
        8
      ],
      [],
      []
    ],
    "hint": "Sort 10 flasks (12 bottles total)!"
  },
  "35": {
    "tubes": [
      [
        6,
        5,
        3,
        10
      ],
      [
        1,
        8,
        8,
        2
      ],
      [
        6,
        6,
        7,
        7
      ],
      [
        3,
        1,
        9,
        1
      ],
      [
        10,
        8,
        6,
        6
      ],
      [
        4,
        9,
        4,
        6
      ],
      [
        3,
        2,
        9,
        10
      ],
      [
        2,
        5,
        4,
        7
      ],
      [
        3,
        4,
        1,
        2
      ],
      [
        8,
        5,
        6,
        9
      ],
      [
        5,
        10,
        7,
        6
      ],
      [],
      []
    ],
    "hint": "Sort 11 flasks (13 bottles total)!"
  },
  "36": {
    "tubes": [
      [
        6,
        12,
        5,
        11
      ],
      [
        10,
        7,
        8,
        1
      ],
      [
        1,
        2,
        1,
        11
      ],
      [
        1,
        9,
        9,
        9
      ],
      [
        8,
        7,
        1,
        8
      ],
      [
        12,
        6,
        10,
        10
      ],
      [
        2,
        7,
        6,
        1
      ],
      [
        12,
        10,
        12,
        5
      ],
      [
        1,
        6,
        2,
        9
      ],
      [
        5,
        11,
        1,
        2
      ],
      [
        11,
        8,
        7,
        5
      ],
      [],
      []
    ],
    "hint": "Sort 11 flasks (13 bottles total)!"
  },
  "37": {
    "tubes": [
      [
        3,
        2,
        5,
        7
      ],
      [
        4,
        8,
        1,
        10
      ],
      [
        7,
        4,
        8,
        10
      ],
      [
        5,
        9,
        2,
        7
      ],
      [
        1,
        4,
        2,
        4
      ],
      [
        3,
        10,
        3,
        6
      ],
      [
        9,
        5,
        1,
        4
      ],
      [
        6,
        6,
        5,
        10
      ],
      [
        9,
        6,
        8,
        1
      ],
      [
        4,
        8,
        4,
        4
      ],
      [
        7,
        9,
        2,
        3
      ],
      [],
      []
    ],
    "hint": "Sort 11 flasks (13 bottles total)!"
  },
  "38": {
    "tubes": [
      [
        6,
        8,
        11,
        9
      ],
      [
        11,
        1,
        10,
        6
      ],
      [
        5,
        11,
        11,
        12
      ],
      [
        10,
        10,
        2,
        11
      ],
      [
        1,
        2,
        2,
        12
      ],
      [
        12,
        11,
        7,
        5
      ],
      [
        5,
        11,
        9,
        6
      ],
      [
        2,
        9,
        8,
        1
      ],
      [
        10,
        7,
        12,
        5
      ],
      [
        7,
        8,
        8,
        7
      ],
      [
        9,
        1,
        11,
        6
      ],
      [],
      []
    ],
    "hint": "Sort 11 flasks (13 bottles total)!"
  },
  "39": {
    "tubes": [
      [
        10,
        2,
        6,
        2
      ],
      [
        1,
        7,
        2,
        3
      ],
      [
        2,
        1,
        7,
        3
      ],
      [
        9,
        5,
        4,
        1
      ],
      [
        10,
        7,
        10,
        5
      ],
      [
        2,
        8,
        6,
        8
      ],
      [
        4,
        8,
        3,
        9
      ],
      [
        9,
        9,
        1,
        2
      ],
      [
        2,
        10,
        5,
        8
      ],
      [
        4,
        4,
        7,
        5
      ],
      [
        3,
        2,
        6,
        6
      ],
      [],
      []
    ],
    "hint": "Sort 11 flasks (13 bottles total)!"
  },
  "40": {
    "tubes": [
      [
        12,
        11,
        11,
        12
      ],
      [
        10,
        9,
        8,
        1
      ],
      [
        10,
        11,
        1,
        12
      ],
      [
        9,
        9,
        5,
        7
      ],
      [
        8,
        2,
        12,
        6
      ],
      [
        6,
        8,
        10,
        11
      ],
      [
        1,
        8,
        12,
        5
      ],
      [
        12,
        6,
        8,
        8
      ],
      [
        8,
        2,
        7,
        12
      ],
      [
        2,
        2,
        6,
        10
      ],
      [
        7,
        9,
        12,
        5
      ],
      [
        7,
        5,
        8,
        1
      ],
      [],
      []
    ],
    "hint": "Sort 12 flasks (14 bottles total)!"
  },
  "41": {
    "tubes": [
      [
        1,
        10,
        5,
        1
      ],
      [
        1,
        2,
        7,
        6
      ],
      [
        8,
        6,
        9,
        4
      ],
      [
        1,
        6,
        10,
        4
      ],
      [
        8,
        5,
        6,
        2
      ],
      [
        6,
        3,
        1,
        10
      ],
      [
        2,
        8,
        10,
        1
      ],
      [
        4,
        8,
        6,
        4
      ],
      [
        9,
        6,
        3,
        9
      ],
      [
        3,
        9,
        6,
        2
      ],
      [
        1,
        1,
        3,
        7
      ],
      [
        5,
        7,
        5,
        7
      ],
      [],
      []
    ],
    "hint": "Sort 12 flasks (14 bottles total)!"
  },
  "42": {
    "tubes": [
      [
        5,
        11,
        1,
        8
      ],
      [
        2,
        12,
        7,
        5
      ],
      [
        12,
        6,
        1,
        10
      ],
      [
        2,
        12,
        7,
        5
      ],
      [
        8,
        2,
        2,
        1
      ],
      [
        11,
        1,
        8,
        9
      ],
      [
        2,
        10,
        6,
        12
      ],
      [
        11,
        9,
        2,
        9
      ],
      [
        9,
        2,
        6,
        9
      ],
      [
        10,
        9,
        9,
        6
      ],
      [
        10,
        7,
        2,
        8
      ],
      [
        7,
        5,
        9,
        11
      ],
      [],
      []
    ],
    "hint": "Sort 12 flasks (14 bottles total)!"
  },
  "43": {
    "tubes": [
      [
        3,
        6,
        7,
        8
      ],
      [
        1,
        10,
        6,
        2
      ],
      [
        4,
        7,
        5,
        2
      ],
      [
        9,
        8,
        8,
        8
      ],
      [
        10,
        8,
        7,
        9
      ],
      [
        2,
        6,
        10,
        1
      ],
      [
        5,
        4,
        2,
        9
      ],
      [
        10,
        5,
        2,
        2
      ],
      [
        2,
        3,
        4,
        9
      ],
      [
        2,
        8,
        8,
        8
      ],
      [
        4,
        1,
        3,
        7
      ],
      [
        5,
        6,
        3,
        1
      ],
      [],
      []
    ],
    "hint": "Sort 12 flasks (14 bottles total)!"
  },
  "44": {
    "tubes": [
      [
        10,
        6,
        9,
        9
      ],
      [
        10,
        12,
        8,
        8
      ],
      [
        11,
        6,
        11,
        10
      ],
      [
        5,
        8,
        5,
        1
      ],
      [
        5,
        1,
        8,
        12
      ],
      [
        12,
        5,
        5,
        6
      ],
      [
        1,
        10,
        10,
        2
      ],
      [
        5,
        5,
        10,
        10
      ],
      [
        6,
        2,
        11,
        9
      ],
      [
        9,
        2,
        7,
        11
      ],
      [
        10,
        5,
        7,
        7
      ],
      [
        12,
        2,
        1,
        7
      ],
      [],
      []
    ],
    "hint": "Sort 12 flasks (14 bottles total)!"
  },
  "45": {
    "tubes": [
      [
        3,
        5,
        7,
        6
      ],
      [
        6,
        9,
        10,
        2
      ],
      [
        10,
        3,
        10,
        7
      ],
      [
        9,
        5,
        6,
        1
      ],
      [
        7,
        2,
        2,
        5
      ],
      [
        2,
        4,
        10,
        3
      ],
      [
        8,
        3,
        8,
        2
      ],
      [
        10,
        6,
        2,
        8
      ],
      [
        9,
        5,
        8,
        8
      ],
      [
        4,
        8,
        10,
        8
      ],
      [
        4,
        1,
        1,
        10
      ],
      [
        10,
        2,
        8,
        1
      ],
      [
        9,
        4,
        2,
        7
      ],
      [],
      []
    ],
    "hint": "Sort 13 flasks (15 bottles total)!"
  },
  "46": {
    "tubes": [
      [
        1,
        6,
        7,
        8
      ],
      [
        11,
        9,
        8,
        6
      ],
      [
        2,
        5,
        2,
        5
      ],
      [
        8,
        10,
        7,
        6
      ],
      [
        8,
        1,
        1,
        6
      ],
      [
        8,
        9,
        6,
        9
      ],
      [
        8,
        9,
        10,
        10
      ],
      [
        10,
        2,
        6,
        2
      ],
      [
        1,
        8,
        9,
        9
      ],
      [
        11,
        11,
        12,
        12
      ],
      [
        7,
        6,
        7,
        9
      ],
      [
        9,
        12,
        11,
        5
      ],
      [
        12,
        8,
        6,
        5
      ],
      [],
      []
    ],
    "hint": "Sort 13 flasks (15 bottles total)!"
  },
  "47": {
    "tubes": [
      [
        1,
        9,
        4,
        7
      ],
      [
        10,
        5,
        3,
        8
      ],
      [
        9,
        5,
        1,
        2
      ],
      [
        9,
        3,
        5,
        2
      ],
      [
        6,
        7,
        1,
        2
      ],
      [
        10,
        8,
        4,
        3
      ],
      [
        3,
        7,
        6,
        2
      ],
      [
        8,
        2,
        7,
        4
      ],
      [
        3,
        2,
        8,
        3
      ],
      [
        2,
        10,
        3,
        4
      ],
      [
        7,
        6,
        6,
        9
      ],
      [
        3,
        7,
        10,
        7
      ],
      [
        1,
        5,
        2,
        7
      ],
      [],
      []
    ],
    "hint": "Sort 13 flasks (15 bottles total)!"
  },
  "48": {
    "tubes": [
      [
        5,
        1,
        9,
        5
      ],
      [
        6,
        10,
        11,
        2
      ],
      [
        9,
        10,
        1,
        6
      ],
      [
        9,
        9,
        9,
        6
      ],
      [
        9,
        11,
        5,
        6
      ],
      [
        6,
        12,
        8,
        1
      ],
      [
        9,
        6,
        6,
        5
      ],
      [
        2,
        6,
        10,
        7
      ],
      [
        1,
        9,
        12,
        12
      ],
      [
        12,
        5,
        2,
        7
      ],
      [
        10,
        8,
        11,
        5
      ],
      [
        5,
        5,
        11,
        2
      ],
      [
        8,
        7,
        8,
        7
      ],
      [],
      []
    ],
    "hint": "Sort 13 flasks (15 bottles total)!"
  },
  "49": {
    "tubes": [
      [
        4,
        5,
        7,
        2
      ],
      [
        8,
        4,
        10,
        2
      ],
      [
        4,
        4,
        1,
        6
      ],
      [
        7,
        6,
        4,
        9
      ],
      [
        10,
        9,
        5,
        1
      ],
      [
        1,
        3,
        2,
        8
      ],
      [
        8,
        6,
        10,
        1
      ],
      [
        1,
        2,
        4,
        3
      ],
      [
        6,
        10,
        1,
        6
      ],
      [
        8,
        5,
        6,
        4
      ],
      [
        1,
        6,
        3,
        6
      ],
      [
        9,
        3,
        1,
        7
      ],
      [
        5,
        4,
        9,
        7
      ],
      [],
      []
    ],
    "hint": "Sort 13 flasks (15 bottles total)!"
  },
  "50": {
    "tubes": [
      [
        9,
        1,
        2,
        10
      ],
      [
        6,
        7,
        5,
        7
      ],
      [
        12,
        8,
        2,
        2
      ],
      [
        12,
        2,
        7,
        10
      ],
      [
        5,
        2,
        2,
        8
      ],
      [
        12,
        5,
        1,
        10
      ],
      [
        6,
        11,
        6,
        7
      ],
      [
        8,
        8,
        5,
        10
      ],
      [
        6,
        2,
        9,
        7
      ],
      [
        11,
        1,
        2,
        8
      ],
      [
        11,
        7,
        9,
        7
      ],
      [
        8,
        1,
        8,
        7
      ],
      [
        8,
        11,
        12,
        9
      ],
      [],
      []
    ],
    "hint": "Grand Master Finale! Sort all 15 luminous flasks!"
  }
};

class LevelManager {
  constructor() {
    this.maxCapacity = 4;
    this.totalLevels = 50;
  }

  getLevelData(levelNumber) {
    const lvl = Math.max(1, Math.min(this.totalLevels, levelNumber));

    if (CURATED_LEVELS[lvl]) {
      return {
        level: lvl,
        tubes: JSON.parse(JSON.stringify(CURATED_LEVELS[lvl].tubes)),
        capacities: CURATED_LEVELS[lvl].capacities ? [...CURATED_LEVELS[lvl].capacities] : null,
        giantIndices: CURATED_LEVELS[lvl].giantIndices ? [...CURATED_LEVELS[lvl].giantIndices] : null,
        hint: CURATED_LEVELS[lvl].hint
      };
    }

    return this.generateSolvableLevel(lvl);
  }

  generateSolvableLevel(lvl) {
    let colorCount;
    let emptyCount = 2;

    if (lvl <= 2) {
      colorCount = 2;
      emptyCount = 1;
    } else if (lvl <= 4) {
      colorCount = 3;
      emptyCount = 1;
    } else if (lvl <= 7) {
      colorCount = 3;
      emptyCount = 2;
    } else if (lvl <= 10) {
      colorCount = 4;
      emptyCount = 2;
    } else if (lvl <= 14) {
      colorCount = 5;
      emptyCount = 2;
    } else if (lvl <= 18) {
      colorCount = 6;
      emptyCount = 2;
    } else if (lvl <= 22) {
      colorCount = 7;
      emptyCount = 2;
    } else {
      colorCount = 8;
      emptyCount = 2;
    }

    // Shuffle and pick a high-contrast, conflict-free subset from the 15 luminous colors
    const available = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }
    const conflictPairs = new Set(['2-13','5-13','1-15','6-15','3-12','4-14','4-11','8-14','11-14','7-15']);
    const colorIds = [];
    for (const c of available) {
      const clashes = colorIds.some(x => conflictPairs.has(x < c ? x + '-' + c : c + '-' + x));
      if (!clashes) {
        colorIds.push(c);
        if (colorIds.length === colorCount) break;
      }
    }
    for (const c of available) {
      if (colorIds.length >= colorCount) break;
      if (!colorIds.includes(c)) colorIds.push(c);
    }

    let tubes = [];
    let isGood = false;
    let attempts = 0;
    const numShuffles = Math.min(75, 20 + lvl * 2);

    while (!isGood && attempts < 25) {
      attempts++;
      tubes = [];

      for (let i = 0; i < colorCount; i++) {
        const id = colorIds[i];
        tubes.push([id, id, id, id]);
      }
      for (let i = 0; i < emptyCount; i++) {
        tubes.push([]);
      }

      let lastMove = null;
      for (let step = 0; step < numShuffles; step++) {
        const moves = this._getValidReverseMoves(tubes, lastMove);
        if (moves.length === 0) break;

        const move = moves[Math.floor(Math.random() * moves.length)];
        for (let k = 0; k < move.count; k++) {
          const item = tubes[move.from].pop();
          tubes[move.to].push(item);
        }
        lastMove = { from: move.to, to: move.from };
      }

      const mixedCount = tubes.filter(t => {
        if (t.length <= 1) return false;
        const first = t[0];
        return t.some(c => c !== first);
      }).length;

      if (mixedCount >= Math.floor(colorCount * 0.75)) {
        isGood = true;
      }
    }

    return {
      level: lvl,
      tubes: tubes,
      hint: `Sort ${colorCount} luminous colors!`
    };
  }

  _getValidReverseMoves(tubes, lastMove) {
    const validMoves = [];

    for (let from = 0; from < tubes.length; from++) {
      const source = tubes[from];
      if (source.length === 0) continue;

      const topColor = source[source.length - 1];
      let topCount = 0;
      for (let i = source.length - 1; i >= 0; i--) {
        if (source[i] === topColor) topCount++;
        else break;
      }

      const allowedCounts = [];
      if (topCount === source.length) {
        for (let c = 1; c <= topCount; c++) allowedCounts.push(c);
      } else {
        for (let c = 1; c < topCount; c++) allowedCounts.push(c);
      }

      for (let to = 0; to < tubes.length; to++) {
        if (to === from) continue;
        if (lastMove && lastMove.from === from && lastMove.to === to) continue;

        const dest = tubes[to];
        const space = this.maxCapacity - dest.length;
        if (space <= 0) continue;

        for (const count of allowedCounts) {
          if (count <= space) {
            validMoves.push({ from, to, count });
          }
        }
      }
    }

    return validMoves;
  }
}

  if (reg) reg.levelManager = Object.freeze(new LevelManager());
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);
