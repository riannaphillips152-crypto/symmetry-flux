/**
 * XENOLUX GENERATIVE SYSTEM // Lanquidity Edition
 * Features: Auto-Gain, High Sensitivity, Full Spectrum
 */

let mic, fft;
let isStarted = false;
let rot = 0;
let smoothing = 0.8; // How "fluid" the movement is
let maxVol = 0.01;   // For auto-calibration

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('display', 'block');
  
  colorMode(HSB, 360, 100, 100, 1);
  angleMode(DEGREES);
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(smoothing, 512);
}

function draw() {
  background(0, 0, 5, 0.12); // Deep space with trails

  // DIAGNOSTIC: Visual Heartbeat (Always visible if code is running)
  noFill();
  stroke(0, 0, 100, 0.2);
  ellipse(mouseX, mouseY, 20);

  if (!isStarted) {
    drawMessage("XENOLUX // STANDBY\nTAP TO SYNC AUDIO");
    return;
  }

  let spectrum = fft.analyze();
  let currentVol = mic.getLevel();

  // --- AUTO-CALIBRATION ---
  // This helps when playing music on the same device at low volume
  if (currentVol > maxVol) maxVol = currentVol;
  let normalizedVol = map(currentVol, 0, maxVol, 0, 1);

  // --- TOP LEFT AUDIO METER ---
  // Proves the mic is actually hearing sound
  drawMeter(currentVol);

  translate(width / 2, height / 2);
  rotate(rot);

  // --- THE GENERATIVE KALEIDOSCOPE ---
  for (let s = 0; s < 6; s++) {
    rotate(60); 
    push();
    
    for (let i = 0; i < spectrum.length; i += 15) {
      let amp = spectrum[i];
      
      // If the amp is too low, we skip to keep the visual "clean"
      if (amp > 5) {
        let hue = map(i, 0, spectrum.length, 0, 360);
        
        // BOOST: We map the radius with a high sensitivity for Sun Ra's textures
        let r = map(amp, 0, 180, 20, height / 1.2); 
        
        stroke(hue, 80, 100, 0.7);
        // Line thickness scales with the normalized "Auto-Gain" volume
        strokeWeight(normalizedVol * 25 + 1);
        
        line(0, 0, r, r);
        
        // Geometric "Dust" at the tips
        if (amp > 150) {
          fill(hue, 50, 100, 0.5);
          rect(r, r, amp/10, amp/10);
        }
      }
    }
    pop();
  }

  rot += 0.4; // The "Cosmic" rotation speed
}

function drawMessage(msg) {
  fill(255);
  noStroke();
  textAlign(CENTER);
  textSize(14);
  text(msg, width/2, height/2);
}

function drawMeter(v) {
  push();
  stroke(0, 0, 100, 0.5);
  noFill();
  rect(20, 20, 100, 10);
  fill(180, 100, 100);
  rect(20, 20, map(v, 0, maxVol, 0, 100), 10);
  pop();
}

function mousePressed() {
  if (!isStarted) {
    userStartAudio();
    mic.start();
    fft.setInput(mic);
    isStarted = true;
    
    // Attempt to hide the HTML status text
    let statusText = document.getElementById('status-text');
    if (statusText) statusText.style.display = 'none';
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
