let mic, fft;
let isStarted = false;
let rot = 0;
let maxVol = 0.001; 
let gain = 10.0; // Cranked sensitivity for internal audio
let sel; 

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('display', 'block');
  colorMode(HSB, 360, 100, 100, 1);
  angleMode(DEGREES);
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 512);

  // Lists all audio inputs and creates a selector in the UI
  mic.getSources(function(devices) {
    sel = createSelect();
    sel.parent('mic-select-container');
    sel.option('SELECT MIC SOURCE', '');
    devices.forEach(device => {
      sel.option(device.label || 'Microphone ' + device.deviceId, device.deviceId);
    });
    sel.changed(changeMic);
  });
}

function changeMic() {
  let deviceId = sel.value();
  if (deviceId) {
    mic.setSource(deviceId);
    // Restart audio context for the new source
    userStartAudio();
    mic.start();
  }
}

function draw() {
  background(260, 30, 2, 0.15); 

  if (!isStarted) {
    drawMessage("XENOLUX // SYSTEM READY\nTAP TO SYNC AUDIO");
    noFill(); stroke(0, 0, 100, 0.3); ellipse(mouseX, mouseY, 20);
    return;
  }

  let spectrum = fft.analyze();
  let currentVol = mic.getLevel();
  if (currentVol > maxVol) maxVol = currentVol;

  // Visual Diagnostic Meter
  drawSignalMeter(currentVol);

  translate(width / 2, height / 2);
  rotate(rot);

  // Generative Engine
  for (let s = 0; s < 6; s++) {
    rotate(60); 
    push();
    for (let i = 0; i < spectrum.length; i += 18) {
      let amp = spectrum[i] * gain; 
      if (amp > 1) { // Ultra-low threshold to catch Sun Ra's textures
        let hue = map(i, 0, spectrum.length, 0, 360);
        let r = map(amp, 0, 60, 20, height / 1.1); 
        
        strokeWeight(map(currentVol, 0, maxVol, 1, 15));
        
        // Chromatic Aberration Layers (Glitch Effect)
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
  rot += 0.2 + (currentVol * 15); 
}

function drawSignalMeter(v) {
  push();
  resetMatrix();
  let meterW = 200;
  let x = width / 2 - meterW / 2;
  let y = height - 45;
  
  noStroke();
  fill(0, 0, 100, 0.1);
  rect(x, y, meterW, 4, 2);
  
  fill(180, 100, 100); 
  let w = map(v, 0, 0.1, 0, meterW, true);
  rect(x, y, w, 4, 2);
  
  textAlign(CENTER);
  textSize(8);
  fill(0, 0, 100, 0.5);
  text("MIC SIGNAL INTENSITY", width / 2, y + 15);
  pop();
}

function drawMessage(msg) {
  fill(255); noStroke(); textAlign(CENTER); textSize(14);
  text(msg, width/2, height/2);
}

function mousePressed() {
  if (!isStarted) {
    userStartAudio();
    mic.start();
    fft.setInput(mic);
    isStarted = true;
    let statusText = document.getElementById('status-text');
    if (statusText) statusText.innerText = "SENSORS ACTIVE";
  }
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }

function exportPoster() { saveCanvas('Xenolux_Poster_' + Date.now(), 'png'); }
