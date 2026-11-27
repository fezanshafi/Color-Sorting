// Quick unit test for tilted fluid geometry
function testFluidGeometry() {
  const isPouringRight = true;
  const N = 3;
  const transferCount = 1;
  const dy = 50;
  const layerH = 42;

  for (let k = 0; k < transferCount; k++) {
    for (let progress = 0; progress <= 1.0; progress += 0.25) {
      const drainingIdx = N - 1 - k;
      const drainAmount = progress * layerH;

      for (let i = 0; i < N; i++) {
        if (i > drainingIdx) continue;
        let topPouringY, topHighY, botPouringY, botHighY;

        if (i === drainingIdx) {
          topPouringY = drainAmount;
          topHighY = topPouringY + dy;
          botPouringY = layerH;
          botHighY = botPouringY + dy;
        } else {
          topPouringY = (drainingIdx - i) * layerH;
          topHighY = topPouringY + dy;
          botPouringY = (drainingIdx - i + 1) * layerH;
          botHighY = botPouringY + dy;
        }

        console.log(`k=${k} p=${progress.toFixed(2)} layer=${i}: top=[${topHighY.toFixed(1)}, ${topPouringY.toFixed(1)}] bot=[${botHighY.toFixed(1)}, ${botPouringY.toFixed(1)}]`);
      }
    }
  }
}

testFluidGeometry();
