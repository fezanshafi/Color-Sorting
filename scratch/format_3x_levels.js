const fs = require('fs');
const levels3x = JSON.parse(fs.readFileSync('scratch/levels_3x_26_50.json', 'utf8'));

const hints = {
  26: "Welcome to 3X Giant Bottles! Center bottle holds 12 units.",
  27: "Fill the 3X Giant Bottle with 12 matching colors to cork it!",
  28: "Carefully buffer colors between standard flasks.",
  29: "Strategic color shifts: giant capacity means huge potential!",
  30: "Six standard flasks surround the towering Giant Flask.",
  31: "Patience and precision: sort 4 colors with room to spare.",
  32: "Seven surrounding flasks! Plan your multi-layer pours.",
  33: "Mastering the single Giant Flask with 8 surrounding tubes!",
  34: "Twin Giant Bottles! Two 12-unit flasks in the laboratory center.",
  35: "Balance colors across both giant flasks.",
  36: "Six standard flasks flank the double giants.",
  37: "Sort out deep color layers between both giants.",
  38: "Seven outer flasks provide critical color staging.",
  39: "Tackle 5 distinct colors across standard and giant flasks.",
  40: "Eight outer flasks! Double giant mastery.",
  41: "Grand scale: 2 giants and 8 surrounding test tubes.",
  42: "Triple Giant Flasks unlocked! 3 imposing 12-unit cylinders.",
  43: "Three giants in the center flanked by 6 standard tubes.",
  44: "Deep laboratory puzzle: fill 3 giant bottles with pure liquids.",
  45: "Seven standard tubes frame the triple giants.",
  46: "Complex multi-stage sorting across 10 laboratory vessels.",
  47: "Eleven flasks! 3 giant bottles and 8 surrounding tubes.",
  48: "The laboratory master test: juggle 6 radiant colors.",
  49: "Penultimate challenge: extreme color sorting precision.",
  50: "The Grand 3X Finale! 3 Giant Cylinders & 8 flasks conquered!"
};

let out = '';
for (let lvl = 26; lvl <= 50; lvl++) {
  const data = levels3x[lvl];
  const obj = {
    tubes: data.tubes,
    capacities: data.tubeCapacities,
    giantIndices: data.giantIndices,
    hint: hints[lvl]
  };
  out += `  "${lvl}": ${JSON.stringify(obj, null, 2)}${lvl < 50 ? ',' : ''}\n`;
}

fs.writeFileSync('scratch/levels_3x_formatted.js', out);
console.log('Formatted levels 26-50 successfully!');
