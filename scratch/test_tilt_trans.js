function testTiltTransition() {
  const N = 3;
  const layerH = 44;
  for (let tf = 0; tf <= 1.0; tf += 0.2) {
    const dy = (50 - (4 - N) * 8) * tf;
    const basePouringY = (1 - tf) * ((4 - N) * layerH);
    const topHighY = basePouringY + dy;
    const topPouringY = basePouringY;
    console.log(`tiltFactor=${tf.toFixed(1)}: pouringY=${topPouringY.toFixed(1)}, highY=${topHighY.toFixed(1)}`);
  }
}
testTiltTransition();
