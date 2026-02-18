let mic, fft;
let isStarted = false;
let rot = 0;
let maxVol = 0.001; 
let gain = 4.5; // High sensitivity boost

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('display', 'block');
  colorMode(HSB, 360, 100, 100, 1);
  angleMode(DEGREES);
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 512);
}

function draw() {
  background(260, 30, 2, 0.15); 

  // DIAGNOSTIC HEARTBEAT
  if (!isStarted) {
    drawMessage("XENOLUX // SYSTEM READY\nTAP TO SYNC AUDIO");
    noFill();
    stroke(0, 0, 100, 0.3);
    ellipse(mouseX, mouseY, 20);
    return;
  }

  let spectrum = fft.analyze();
  let currentVol = mic.getLevel();
  if (currentVol > maxVol) maxVol = currentVol;

  // --- NEW: SIGNAL METER ---
  // If this bar moves, the "Seeing Sound" part is working!
  drawSignalMeter(currentVol);

  translate(width / 2, height / 2);
  rotate(rot);

  // GENERATIVE ENGINE
  for (let s = 0; s < 6; s++) {
    rotate(60); 
    push();
    for (let i = 0; i < spectrum.length; i += 18) {
      let amp = spectrum[i] * gain; 
      if (amp > 2) { 
        let hue = map(i, 0, spectrum.length, 0, 360);
        let r = map(amp, 0, 80, 20, height / 1.1); 
        
        strokeWeight(map(currentVol, 0, maxVol, 1, 15));
        
        // Chromatic Aberration Layers
        stroke(180, 80, 100, 0.2);
        line(0, 0, r + random(-2, 2), r);
        stroke(300, 80, 100, 0.2);
        line(0, 0, r, r + random(-2, 2));
        stroke(hue, 70, 100, 0.8);
        line(0, 0, r, r);
      }
    }
    pop();
  }
  rot += 0.2 + (currentVol * 5); 
}

function drawSignalMeter(v) {
  push();
  resetMatrix(); // Keep the meter fixed in the corner
  let meterW = 200;
  let meterH = 4;
  let x = width / 2 - meterW / 2;
  let y = height - 40;
  
  // Background bar
  noStroke();
  fill(0, 0, 100, 0.1);
  rect(x, y, meterW, meterH, 2);
  
  // Active signal bar
  fill(180, 100, 100); // Xenolux blue
  let w = map(v, 0, 0.1, 0, meterW, true);
  rect(x, y, w, meterH, 2);
  
  // Label
  textAlign(CENTER);
  textSize(8);
  fill(0, 0, 100, 0.5);
  text("MIC SIGNAL INTENSITY", width / 2, y + 15);
  pop();
}

function drawMessage(msg) {
  fill(255);
  noStroke();
  textAlign(CENTER);
  textSize(14);
  text(msg, width/2, height/2);
}

function mousePressed() {
  if (!isStarted) {
    userStartAudio();
    mic.start();
    fft.setInput(mic);
    isStarted = true;
    let status = document.getElementById('status-text');
    if(status) status.innerText = "SENSORS ACTIVE";
  }
}
