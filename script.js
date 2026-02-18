let mic, fft;
let isStarted = false;
let rot = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  // Full HSB Mode: 360 degrees of color
  colorMode(HSB, 360, 100, 100, 1);
  angleMode(DEGREES);
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 512); 
}

function draw() {
  background(0, 0, 5, 0.1); 

  let mx = mouseX || width/2;
  let my = mouseY || height/2;

  let spectrum = fft.analyze();
  let vol = mic.getLevel();

  translate(width/2, height/2);
  rotate(rot);

  // Symmetry Loop (6-way kaleidoscope)
  for (let s = 0; s < 6; s++) {
    rotate(60); 
    push();
    
    for (let i = 0; i < spectrum.length; i += 15) {
      let amp = spectrum[i];
      
      // FULL COLOR SWATCH MAPPING:
      // Maps the frequency index (0-512) to the full color wheel (0-360)
      let hue = map(i, 0, spectrum.length, 0, 360); 
      
      // If mic is off, use mouse distance for size
      let d = dist(mx, my, width/2, height/2);
      let size = isStarted ? map(amp, 0, 255, 10, height/1.5) : map(d, 0, width/2, 10, height/2);

      // Visual Logic: Saturation pulses with volume
      stroke(hue, map(vol, 0, 0.5, 60, 100), 100, 0.7);
      strokeWeight(isStarted ? map(vol, 0, 0.5, 1, 30) : 2);
      noFill();
      
      // The "Chromacoustic" Geometry
      rectMode(CENTER);
      rect(size, size, size / 4, size / 4);
      ellipse(size, size, 10);
      
      // Connecting lines for a web-like festival feel
      strokeWeight(0.5);
      line(0, 0, size, size);
    }
    pop();
  }

  rot += 0.3; 
}

function mousePressed() {
  if (!isStarted) {
    userStartAudio();
    mic.start();
    fft.setInput(mic);
    isStarted = true;
    // Update the UI text via JS
    let status = document.getElementById('status-text');
    if(status) status.innerText = "SYSTEM ACTIVE // SEEING SOUND";
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}