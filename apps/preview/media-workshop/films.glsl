#version 300 es
precision highp float;

// Four little scenes of painted clay and card. Every shape is a distance
// written by hand here: there are no models, pictures or textures.

uniform vec2 pictureSize;
uniform float time;
uniform int film;

// The marble film only: worked out for each picture in films-choreography.mjs.
uniform vec3 marble;
uniform float marbleSquash;
uniform float marbleTurn;
uniform float switchOn;
uniform float buttonPress;
uniform float sliderFill;
uniform float ringPulse;
uniform float confettiAge;
uniform vec3 cameraPlace;
uniform vec3 cameraGoal;

out vec4 color;

const float PI = 3.14159265;
const int MARBLE = 0;
const int SEA = 1;
const int TRAIN = 2;
const int SNOW = 3;
const float LOOP = 8.0;

// ---- shapes ----

mat2 turn(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c);
}

float chance(float seed) {
  return fract(sin(seed * 91.17) * 47453.5453);
}

float roundBox(vec3 p, vec3 side, float corner) {
  vec3 q = abs(p) - side + corner;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - corner;
}

float roundRect(vec2 p, vec2 side, float corner) {
  vec2 q = abs(p) - side + corner;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

float standingPill(vec3 p, float reach, float radius, float halfHeight, float corner) {
  vec2 q = vec2(length(vec2(max(abs(p.x) - reach, 0.0), p.z)) - radius + corner,
                abs(p.y) - halfHeight + corner);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - corner;
}

float cylinder(vec3 p, float radius, float halfHeight, float corner) {
  return standingPill(p, 0.0, radius, halfHeight, corner);
}

float ringShape(vec3 p, float radius, float thickness) {
  return length(vec2(length(p.xz) - radius, p.y)) - thickness;
}

float egg(vec3 p, vec3 radii) {
  float k = length(p / radii);
  return (k - 1.0) * min(radii.x, min(radii.y, radii.z));
}

float cone(vec3 p, float radius, float height) {
  vec2 q = vec2(length(p.xz), p.y);
  vec2 slope = normalize(vec2(height, radius));
  return max(dot(q - vec2(radius, 0.0), slope), -q.y) - 0.03;
}

float softUnion(float a, float b, float softness) {
  float h = clamp(0.5 + 0.5 * (b - a) / softness, 0.0, 1.0);
  return mix(b, a, h) - softness * h * (1.0 - h);
}

// A cut-out card standing on the stage, with a top edge that changes along x.
float card(vec3 p, float depth, float top, float steepness) {
  return max((p.y - top) * steepness, abs(p.z - depth) - 0.07) - 0.025;
}

vec2 nearer(vec2 a, vec2 b) {
  if (a.x < b.x) {
    return a;
  }
  return b;
}

// ---- the marble and the controls ----

vec2 marbleScene(vec3 p) {
  vec2 seen = vec2(p.y, 1.0);

  vec3 b = p - marble;
  b.y = b.y / (1.0 - marbleSquash);
  b.xz = b.xz * (1.0 - marbleSquash * 0.45);
  seen = nearer(seen, vec2((length(b) - 0.5) * 0.85, 2.0));

  // A switch: the marble is its knob.
  vec3 s = p - vec3(4.0, 0.22, 0.0);
  float pill = standingPill(s, 1.05, 0.78, 0.22, 0.12);
  float groove = standingPill(s - vec3(0.0, 0.3, 0.0), 1.05, 0.60, 0.22, 0.10);
  seen = nearer(seen, vec2(max(pill, -groove), 3.0));

  // A button on its base.
  vec3 k = p - vec3(9.0, 0.0, 0.0);
  seen = nearer(seen, vec2(roundBox(k - vec3(0.0, 0.14, 0.0), vec3(1.35, 0.14, 0.95), 0.12), 4.0));
  seen = nearer(seen, vec2(roundBox(k - vec3(0.0, 0.48 - buttonPress * 0.24, 0.0), vec3(1.12, 0.26, 0.74), 0.20), 5.0));

  // A slider which fills behind the marble.
  vec3 l = p - vec3(14.5, 0.16, 0.0);
  seen = nearer(seen, vec2(standingPill(l, 2.5, 0.34, 0.16, 0.12), 6.0));

  // A ring with a cushion, where the marble comes to rest.
  vec3 r = p - vec3(22.0, 0.0, 0.0);
  seen = nearer(seen, vec2(ringShape(r - vec3(0.0, 0.24, 0.0), 1.35 + ringPulse * 0.14, 0.24), 7.0));
  seen = nearer(seen, vec2(cylinder(r - vec3(0.0, 0.08, 0.0), 1.05, 0.08, 0.06), 8.0));

  // Clay things in the back, a new one every three steps.
  float cell = floor(p.x / 3.0 + 0.5);
  vec3 q = vec3(p.x - cell * 3.0, p.y, p.z + 3.6 + chance(cell) * 1.4);
  float size = 0.55 + 0.45 * chance(cell + 7.0);
  float kind = mod(cell, 4.0);
  float thing = 10.0;

  if (kind < 0.5) {
    thing = cylinder(q - vec3(0.0, size * 1.5, 0.0), size * 0.62, size * 1.5, 0.22);
  } else if (kind < 1.5) {
    thing = length(q - vec3(0.0, size, 0.0)) - size;
  } else if (kind < 2.5) {
    vec3 a = q - vec3(0.0, size * 0.9, 0.0);
    float arch = max(abs(length(vec2(a.x, max(a.y, 0.0))) - size * 0.85) - size * 0.27, abs(a.z) - 0.34);
    thing = max(arch, -q.y) - 0.05;
  } else {
    thing = cone(q, size * 0.95, size * 2.3) - 0.04;
  }

  seen = nearer(seen, vec2(thing * 0.8, 20.0 + mod(cell * 3.0, 5.0)));

  if (confettiAge > 0.0) {
    vec3 c = p - vec3(22.0, 0.9, 0.0);

    if (length(c) < 6.5) {
      for (int piece = 0; piece < 16; piece++) {
        float seed = float(piece);
        float angle = seed * 2.39996;
        float speed = 1.1 + 1.5 * chance(seed);
        float high = 3.6 + 2.2 * chance(seed + 3.0);
        vec3 place = vec3(cos(angle) * speed * confettiAge,
                          high * confettiAge - 4.2 * confettiAge * confettiAge,
                          sin(angle) * speed * confettiAge * 0.8);
        // On the floor a piece stays where it fell.
        place.y = max(place.y, -0.78);
        seen = nearer(seen, vec2(length(c - place) - 0.12, 20.0 + mod(seed, 5.0)));
      }
    }
  }

  return seen;
}

// ---- last light at sea: a paper theatre ----

float waveTop(float x, float row) {
  float sway = 0.28 * sin(2.0 * PI * time / 4.0 + row * 1.7);
  float bob = 0.07 * cos(2.0 * PI * time / 4.0 + row * 1.7);
  float along = (x + sway + row * 0.37) * 1.45;
  return -0.55 + row * 0.42 + bob + 0.26 * (1.0 - abs(sin(along)));
}

vec2 seaScene(vec3 p) {
  vec2 seen = vec2(p.z + 6.2, 30.0);

  for (int layer = 0; layer < 5; layer++) {
    float row = float(layer);
    float depth = 1.2 - row * 1.05;
    seen = nearer(seen, vec2(card(p, depth, waveTop(p.x, row), 0.72), 31.0 + row));
  }

  float rock = 0.13 * sin(2.0 * PI * time / 4.0 + 0.8);
  vec3 b = p - vec3(-0.25 + 0.22 * sin(2.0 * PI * time / LOOP), 0.62 + 0.10 * sin(2.0 * PI * time / 4.0 + 2.2), -1.45);
  b.xy = turn(rock) * b.xy;
  float hull = max(egg(b - vec3(0.0, 0.22, 0.0), vec3(1.0, 0.62, 0.36)), b.y - 0.16);
  seen = nearer(seen, vec2(hull * 0.9, 40.0));
  seen = nearer(seen, vec2(cylinder(b - vec3(0.02, 1.05, 0.0), 0.035, 0.95, 0.02), 41.0));

  float sail = max(max(dot(b.xy - vec2(0.98, 0.34), normalize(vec2(1.55, 0.92))), 0.12 - b.x), 0.34 - b.y);
  seen = nearer(seen, vec2(max(sail, abs(b.z) - 0.035) - 0.02, 42.0));
  float jib = max(max(dot(b.xy - vec2(-0.74, 0.34), normalize(vec2(-1.25, 0.66))), b.x + 0.10), 0.34 - b.y);
  seen = nearer(seen, vec2(max(jib, abs(b.z) - 0.035) - 0.02, 43.0));

  vec3 sun = p - vec3(0.55, 2.35, -4.9);
  seen = nearer(seen, vec2(egg(sun, vec3(1.0, 1.0, 0.25)), 44.0));
  float beam = atan(sun.y, sun.x) + time / LOOP * PI / 7.0;
  float part = PI / 7.0;
  float beamPlace = mod(beam, part) - part * 0.5;
  vec2 onRing = length(sun.xy) * vec2(cos(beamPlace), sin(beamPlace));
  seen = nearer(seen, vec2((length(vec3(onRing - vec2(1.38, 0.0), sun.z)) - 0.085) * 0.9, 45.0));

  for (int cloudNumber = 0; cloudNumber < 2; cloudNumber++) {
    float side = float(cloudNumber);
    vec3 c = p - vec3(-1.15 + side * 2.55 + 0.12 * sin(2.0 * PI * time / LOOP + side * 2.0), 4.15 - side * 0.62, -3.3 - side * 0.5);
    float puff = length(c) - 0.42;
    puff = softUnion(puff, length(c - vec3(0.48, -0.08, 0.0)) - 0.31, 0.12);
    puff = softUnion(puff, length(c - vec3(-0.50, -0.10, 0.0)) - 0.29, 0.12);
    seen = nearer(seen, vec2(puff * 0.9, 46.0));
    seen = nearer(seen, vec2(cylinder(c - vec3(0.0, 2.3, 0.0), 0.012, 2.0, 0.005), 47.0));
  }

  // A fish that jumps once in every round.
  float jump = clamp((time - 3.3) / 1.5, 0.0, 1.0);
  vec3 f = p - vec3(1.45 - 1.4 * jump, -1.5 + 2.5 * sin(jump * PI), 0.65);
  f.xy = turn(-cos(jump * PI) * 1.0) * f.xy;
  float fish = egg(f, vec3(0.30, 0.15, 0.10));
  float tail = max(abs(f.y) - (f.x - 0.22) * 0.8, max(f.x - 0.46, abs(f.z) - 0.03)) - 0.015;
  seen = nearer(seen, vec2(min(fish, tail) * 0.8, 48.0));

  return seen;
}

// ---- a window seat ----

float hillTop(float x, float period, float seed) {
  float along = 2.0 * PI * x / period;
  return 0.55 * sin(along + seed) + 0.27 * sin(2.0 * along + seed * 2.7);
}

// Light on the hills does not pass the carriage first.
bool isOutside = false;

float hillTree(float nearX, vec3 out_, float cell) {
  float round_ = mod(cell, 5.0);
  float high = 0.75 + 0.5 * chance(round_ + 2.0);
  float middle = (cell + 0.5) * 1.6;
  float ground = 0.62 + hillTop(middle, 8.0, 2.4) * 0.7;
  vec3 tree = vec3(nearX - middle, out_.y - ground, out_.z + 5.55);
  return min(cone(tree - vec3(0.0, 0.15, 0.0), 0.42 * high, 0.95 * high),
             cone(tree - vec3(0.0, 0.15 + 0.45 * high, 0.0), 0.31 * high, 0.85 * high));
}

vec2 trainScene(vec3 p) {
  vec2 seen = vec2(p.z + 15.0, 50.0);
  float shake = 0.012 * sin(2.0 * PI * time * 2.0) + 0.008 * sin(2.0 * PI * time * 3.0);
  vec3 out_ = p - vec3(0.0, shake, 0.0);

  // Each layer passes a whole number of its rounds, so the film can repeat.
  float farX = out_.x + time / LOOP * 6.0;
  float peak = abs(mod(farX, 3.0) - 1.5) * 1.5 + abs(mod(farX + 0.8, 2.0) - 1.0) * 0.55;
  seen = nearer(seen, vec2(card(out_, -12.5, 5.05 - peak, 0.52), 51.0));
  float middleX = out_.x + time / LOOP * 9.0;
  seen = nearer(seen, vec2(card(out_, -9.0, 1.75 + hillTop(middleX, 9.0, 1.0), 0.75), 52.0));
  float nearX = out_.x + time / LOOP * 16.0;
  seen = nearer(seen, vec2(card(out_, -6.0, 0.72 + hillTop(nearX, 8.0, 2.4) * 0.7, 0.75), 53.0));

  // Trees on the near hill.
  float cell = floor(nearX / 1.6);

  for (int neighbour = -1; neighbour <= 1; neighbour++) {
    float treeCell = cell + float(neighbour);
    float autumn = step(0.6, chance(mod(treeCell, 5.0) + 9.0));
    seen = nearer(seen, vec2(hillTree(nearX, out_, treeCell) * 0.8, 54.0 + autumn));
  }

  float laneX = out_.x + time / LOOP * 40.0;
  seen = nearer(seen, vec2(card(out_, -3.6, -0.15 + 0.10 * sin(2.0 * PI * laneX / 5.0), 0.8), 56.0));
  float poleX = mod(laneX, 10.0) - 5.0;
  vec3 pole = vec3(poleX, out_.y - 1.5, out_.z + 3.2);
  float post = min(cylinder(pole, 0.06, 3.0, 0.02), roundBox(pole - vec3(0.0, 1.9, 0.0), vec3(0.45, 0.05, 0.05), 0.02));
  seen = nearer(seen, vec2(post * 0.7, 57.0));

  vec3 sun = out_ - vec3(0.95, 4.6, -13.4);
  seen = nearer(seen, vec2(egg(sun, vec3(0.75, 0.75, 0.2)), 58.0));
  float cloudX = mod(out_.x + time / LOOP * 7.0, 7.0) - 3.5;
  vec3 c = vec3(cloudX, out_.y - 5.4, out_.z + 11.0);
  float puff = softUnion(length(c) - 0.48, length(c - vec3(0.55, -0.08, 0.0)) - 0.33, 0.15);
  puff = softUnion(puff, length(c - vec3(-0.55, -0.1, 0.0)) - 0.3, 0.15);
  seen = nearer(seen, vec2(puff * 0.8, 46.0));

  if (isOutside) {
    return seen;
  }

  // The wall of the carriage with its window.
  vec2 w = p.xy - vec2(0.0, 2.35);
  float opening = roundRect(w, vec2(1.20, 1.72), 0.42);
  seen = nearer(seen, vec2(max(-opening, abs(p.z) - 0.16) , 60.0));
  float frame = max(abs(opening) - 0.10, abs(p.z - 0.18) - 0.07) - 0.03;
  seen = nearer(seen, vec2(frame, 61.0));
  float rim = max(abs(opening + 0.02) - 0.02, abs(p.z) - 0.2);
  seen = nearer(seen, vec2(rim, 61.0));

  vec3 sill = p - vec3(0.0, 0.18, 0.62);
  seen = nearer(seen, vec2(roundBox(sill, vec3(1.75, 0.09, 0.52), 0.07), 62.0));

  vec3 cup = p - vec3(-0.62, 0.55 + shake, 0.72);
  float mug = cylinder(cup, 0.25, 0.27, 0.06);
  mug = max(mug, -cylinder(cup - vec3(0.0, 0.12, 0.0), 0.20, 0.27, 0.04));
  vec3 grip = cup - vec3(-0.27, 0.0, 0.0);
  mug = min(mug, ringShape(grip.xzy, 0.13, 0.035));
  seen = nearer(seen, vec2(mug * 0.9, 63.0));
  seen = nearer(seen, vec2(cylinder(cup - vec3(0.0, 0.05, 0.0), 0.20, 0.08, 0.01), 64.0));

  vec3 book = p - vec3(0.62, 0.33, 0.72);
  book.xz = turn(0.32) * book.xz;
  seen = nearer(seen, vec2(roundBox(book, vec3(0.42, 0.055, 0.30), 0.03), 65.0));
  book.xz = turn(-0.5) * book.xz;
  seen = nearer(seen, vec2(roundBox(book - vec3(0.0, 0.11, 0.0), vec3(0.36, 0.05, 0.26), 0.03), 66.0));

  // A curtain that sways with the carriage.
  float fold = 0.05 * sin(p.x * 26.0) + 0.02 * sin(2.0 * PI * time / 2.0 + p.y);
  vec3 cloth = p - vec3(-1.42, 2.55, 0.42 + fold);
  seen = nearer(seen, vec2(roundBox(cloth, vec3(0.34 + 0.05 * sin(p.y * 1.4), 1.95, 0.05), 0.04) * 0.5, 67.0));

  return seen;
}

// ---- the first night at the hut ----

float snowTop(vec2 place) {
  return 0.22 * sin(place.x * 0.9 + 0.6) * cos(place.y * 0.7) + 0.10 * sin(place.x * 1.9 + place.y);
}

float pine(vec3 p, float size) {
  p /= size;
  float tree = cone(p - vec3(0.0, 0.35, 0.0), 0.72, 1.15);
  tree = min(tree, cone(p - vec3(0.0, 0.95, 0.0), 0.56, 1.0));
  tree = min(tree, cone(p - vec3(0.0, 1.5, 0.0), 0.40, 0.9));
  tree = min(tree, cylinder(p - vec3(0.0, 0.2, 0.0), 0.12, 0.25, 0.02));
  return tree * size * 0.8;
}

vec2 snowScene(vec3 p) {
  vec2 seen = vec2((p.y - snowTop(p.xz)) * 0.8, 70.0);
  seen = nearer(seen, vec2(p.z + 11.0, 71.0));

  vec3 h = p - vec3(0.15, 0.85, -0.6);
  h.xz = turn(0.42) * h.xz;
  // Logs lie on each other, so the walls have a soft rib for every one.
  float ribs = 0.022 * abs(sin(h.y * 13.0));
  seen = nearer(seen, vec2((roundBox(h, vec3(1.02, 0.85, 0.85), 0.05) - ribs) * 0.85, 72.0));

  vec3 roof = h - vec3(0.0, 0.80, 0.0);
  roof.x = abs(roof.x);
  vec2 along = normalize(vec2(1.0, -0.86));
  vec2 slope = roof.xy - vec2(0.0, 1.02);
  vec2 onRoof = vec2(dot(slope, along), dot(slope, vec2(-along.y, along.x)));
  float gable = max(max(dot(slope, vec2(-along.y, along.x)), -roof.y), roof.z * 0.0 + abs(roof.z) - 0.82);
  seen = nearer(seen, vec2(gable * 0.9, 72.0));
  seen = nearer(seen, vec2(roundBox(vec3(onRoof.x - 0.82, onRoof.y - 0.03, roof.z), vec3(0.86, 0.06, 1.08), 0.03), 73.0));
  float cover = 0.15 + 0.03 * sin(roof.z * 5.0 + onRoof.x * 3.0);
  seen = nearer(seen, vec2(roundBox(vec3(onRoof.x - 0.76, onRoof.y - 0.17, roof.z), vec3(0.84, cover, 1.06), 0.13) * 0.9, 70.0));

  vec3 stack = h - vec3(0.52, 1.75, -0.35);
  seen = nearer(seen, vec2(roundBox(stack, vec3(0.17, 0.48, 0.17), 0.04), 74.0));
  seen = nearer(seen, vec2(roundBox(stack - vec3(0.0, 0.52, 0.0), vec3(0.23, 0.08, 0.23), 0.07), 70.0));

  vec3 door = h - vec3(-0.42, -0.22, 0.87);
  seen = nearer(seen, vec2(max(roundRect(door.xy, vec2(0.25, 0.52), 0.10), abs(door.z) - 0.05) - 0.015, 75.0));
  seen = nearer(seen, vec2(length(door - vec3(0.15, -0.02, 0.08)) - 0.035, 76.0));
  vec3 pane = h - vec3(0.42, 0.08, 0.87);
  float glass = roundRect(pane.xy, vec2(0.30, 0.27), 0.05);
  seen = nearer(seen, vec2(max(glass, abs(pane.z) - 0.035), 77.0));
  float bars = max(abs(glass) - 0.045, abs(pane.z) - 0.07) - 0.01;
  bars = min(bars, max(min(abs(pane.x), abs(pane.y)) - 0.022, max(glass, abs(pane.z) - 0.06)));
  seen = nearer(seen, vec2(bars, 75.0));

  // Smoke: balls that rise, grow and melt together. Each takes the next one's place.
  float smoke = 10.0;

  for (int puffNumber = 0; puffNumber < 6; puffNumber++) {
    float age = fract(time / LOOP * 2.0 + float(puffNumber) / 6.0);
    vec3 place = vec3(0.25 * sin(age * 4.0) + age * 0.5, 0.62 + age * 2.5, 0.0);
    float size = 0.06 + 0.26 * age * smoothstep(1.0, 0.75, age);
    smoke = softUnion(smoke, length(stack - place) - size, 0.16);
  }

  seen = nearer(seen, vec2(smoke * 0.9, 78.0));

  seen = nearer(seen, vec2(pine(p - vec3(-1.75, 0.0, -1.9), 1.35), 79.0));
  seen = nearer(seen, vec2(pine(p - vec3(1.95, 0.0, -2.6), 1.65), 79.0));
  seen = nearer(seen, vec2(pine(p - vec3(-1.35, -0.1, 1.05), 0.62), 79.0));
  seen = nearer(seen, vec2(pine(p - vec3(-3.0, 0.0, -4.4), 1.9), 79.0));
  seen = nearer(seen, vec2(pine(p - vec3(0.6, 0.0, -5.2), 1.8), 79.0));

  vec3 moon = p - vec3(-1.25, 6.4, -9.6);
  seen = nearer(seen, vec2(egg(moon, vec3(0.72, 0.72, 0.3)), 80.0));

  return seen;
}

vec2 scene(vec3 p) {
  if (film == MARBLE) {
    return marbleScene(p);
  }
  if (film == SEA) {
    return seaScene(p);
  }
  if (film == TRAIN) {
    return trainScene(p);
  }
  return snowScene(p);
}

// ---- paint ----

vec3 paint(int red, int green, int blue) {
  return pow(vec3(float(red), float(green), float(blue)) / 255.0, vec3(2.2));
}

vec3 clayColor(float number) {
  if (number < 0.5) {
    return paint(255, 196, 92);
  }
  if (number < 1.5) {
    return paint(126, 142, 240);
  }
  if (number < 2.5) {
    return paint(255, 150, 138);
  }
  if (number < 3.5) {
    return paint(122, 205, 178);
  }
  return paint(236, 226, 250);
}

// The color, and in the last number how much the thing shines by itself.
vec4 paintOf(float thing, vec3 p) {
  if (thing < 1.5) {
    return vec4(paint(188, 176, 240), 0.0);
  }
  if (thing < 2.5) {
    vec3 b = p - marble;
    b.xy = turn(marbleTurn) * b.xy;
    float band = smoothstep(0.02, 0.0, abs(b.y + 0.12 * sin(b.x * 6.0)) - 0.10);
    return vec4(mix(paint(255, 92, 78), paint(255, 236, 214), band), 0.0);
  }
  if (thing < 3.5) {
    return vec4(mix(paint(190, 186, 208), paint(64, 196, 128), switchOn), 0.0);
  }
  if (thing < 4.5) {
    return vec4(paint(92, 84, 160), 0.0);
  }
  if (thing < 5.5) {
    return vec4(mix(paint(116, 104, 236), paint(150, 136, 255), buttonPress), buttonPress * 0.25);
  }
  if (thing < 6.5) {
    float filled = smoothstep(0.02, -0.02, p.x - sliderFill);
    return vec4(mix(paint(204, 199, 226), paint(255, 176, 52), filled), 0.0);
  }
  if (thing < 7.5) {
    return vec4(mix(paint(255, 214, 224), paint(255, 128, 160), clamp(ringPulse + 0.35, 0.0, 1.0)), 0.0);
  }
  if (thing < 8.5) {
    return vec4(paint(255, 244, 236), 0.0);
  }
  if (thing < 26.0) {
    return vec4(clayColor(thing - 20.0), 0.0);
  }
  if (thing < 30.5) {
    float high = clamp((p.y - 0.5) / 5.5, 0.0, 1.0);
    vec3 sky = mix(paint(255, 190, 130), paint(238, 128, 140), smoothstep(0.0, 0.5, high));
    return vec4(mix(sky, paint(96, 84, 150), smoothstep(0.45, 1.0, high)), 1.6);
  }
  if (thing < 35.5) {
    float row = thing - 31.0;
    float foam = smoothstep(0.075, 0.045, waveTop(p.x, row) - p.y);
    vec3 water = mix(paint(34, 78, 128), paint(120, 172, 196), row / 4.0);
    return vec4(mix(water, paint(250, 240, 230), foam), 0.0);
  }
  if (thing < 40.5) {
    float band = smoothstep(0.01, 0.0, abs(p.y - 0.70 - 0.10 * sin(2.0 * PI * time / 4.0 + 2.2)) - 0.05);
    return vec4(mix(paint(206, 74, 62), paint(255, 240, 222), band), 0.0);
  }
  if (thing < 41.5) {
    return vec4(paint(120, 78, 58), 0.0);
  }
  if (thing < 42.5) {
    return vec4(paint(255, 244, 226), 0.12);
  }
  if (thing < 43.5) {
    return vec4(paint(255, 178, 84), 0.10);
  }
  if (thing < 45.5) {
    return vec4(paint(255, 226, 150), 1.9);
  }
  if (thing < 46.5) {
    return vec4(paint(255, 244, 240), 0.12);
  }
  if (thing < 47.5) {
    return vec4(paint(240, 214, 206), 0.0);
  }
  if (thing < 48.5) {
    return vec4(paint(255, 146, 84), 0.10);
  }
  if (thing < 50.5) {
    float high = clamp(p.y / 7.0, 0.0, 1.0);
    return vec4(mix(paint(255, 232, 200), paint(122, 190, 226), smoothstep(0.1, 0.9, high)), 1.25);
  }
  if (thing < 51.5) {
    float cap = smoothstep(3.55, 3.75, p.y + 0.16 * sin(p.x * 7.0 + time / LOOP * 6.0 * 7.0));
    return vec4(mix(paint(138, 158, 200), paint(250, 250, 255), cap), 0.12);
  }
  if (thing < 52.5) {
    return vec4(paint(122, 178, 150), 0.05);
  }
  if (thing < 53.5) {
    return vec4(paint(148, 196, 104), 0.0);
  }
  if (thing < 54.5) {
    return vec4(paint(46, 118, 92), 0.0);
  }
  if (thing < 55.5) {
    return vec4(paint(232, 140, 66), 0.0);
  }
  if (thing < 56.5) {
    return vec4(paint(226, 192, 108), 0.0);
  }
  if (thing < 57.5) {
    return vec4(paint(104, 74, 62), 0.0);
  }
  if (thing < 58.5) {
    return vec4(paint(255, 236, 170), 2.0);
  }
  if (thing < 60.5) {
    float board = smoothstep(0.012, 0.0, abs(fract(p.y * 0.9) - 0.5) - 0.012);
    return vec4(mix(paint(38, 92, 98), paint(28, 70, 76), board), 0.0);
  }
  if (thing < 61.5) {
    return vec4(paint(246, 232, 206), 0.0);
  }
  if (thing < 62.5) {
    return vec4(paint(196, 138, 92), 0.0);
  }
  if (thing < 63.5) {
    return vec4(paint(240, 96, 76), 0.0);
  }
  if (thing < 64.5) {
    return vec4(paint(74, 42, 30), 0.0);
  }
  if (thing < 65.5) {
    return vec4(paint(250, 196, 82), 0.0);
  }
  if (thing < 66.5) {
    return vec4(paint(92, 112, 206), 0.0);
  }
  if (thing < 67.5) {
    return vec4(paint(238, 150, 104), 0.0);
  }
  if (thing < 70.5) {
    return vec4(paint(226, 234, 252), 0.0);
  }
  if (thing < 71.5) {
    float high = clamp(p.y / 9.0, 0.0, 1.0);
    vec2 cell = floor(p.xy * 2.2);
    vec2 place = fract(p.xy * 2.2) - 0.5;
    float seed = cell.x + cell.y * 31.0;
    float twinkle = 0.6 + 0.4 * sin(2.0 * PI * time / 4.0 + seed);
    float star = step(0.72, chance(seed)) * smoothstep(0.07, 0.03, length(place)) * twinkle;
    vec3 night = mix(paint(94, 98, 168), paint(26, 30, 78), smoothstep(0.05, 0.8, high));
    return vec4(night + vec3(1.0, 0.95, 0.8) * star * step(2.0, p.y), 1.0);
  }
  if (thing < 72.5) {
    return vec4(paint(150, 92, 66), 0.0);
  }
  if (thing < 73.5) {
    return vec4(paint(92, 56, 50), 0.0);
  }
  if (thing < 74.5) {
    return vec4(paint(168, 100, 88), 0.0);
  }
  if (thing < 75.5) {
    return vec4(paint(196, 68, 62), 0.0);
  }
  if (thing < 76.5) {
    return vec4(paint(255, 214, 120), 0.2);
  }
  if (thing < 77.5) {
    float flicker = 1.0 + 0.05 * sin(2.0 * PI * time * 1.5) + 0.04 * sin(2.0 * PI * time * 2.25);
    return vec4(paint(255, 204, 112), 1.35 * flicker);
  }
  if (thing < 78.5) {
    return vec4(paint(206, 206, 232), 0.12);
  }
  if (thing < 79.5) {
    float snow = smoothstep(0.35, 0.6, sin(p.y * 6.5 + 0.6 * sin(p.x * 5.0)));
    return vec4(mix(paint(40, 92, 98), paint(222, 232, 252), snow * 0.75), 0.0);
  }
  return vec4(paint(255, 244, 206), 1.9);
}

// ---- light ----

vec3 surfaceDirection(vec3 p, float reach) {
  vec2 e = vec2(max(0.0012, reach * 0.0004), 0.0);
  return normalize(vec3(scene(p + e.xyy).x - scene(p - e.xyy).x,
                        scene(p + e.yxy).x - scene(p - e.yxy).x,
                        scene(p + e.yyx).x - scene(p - e.yyx).x));
}

float softShadow(vec3 from, vec3 toLight) {
  float light = 1.0;
  float reach = 0.03;

  for (int stepNumber = 0; stepNumber < 36; stepNumber++) {
    float room = scene(from + toLight * reach).x;
    light = min(light, 9.0 * room / reach);
    reach += clamp(room, 0.025, 0.35);

    if (light < 0.004 || reach > 9.0) {
      break;
    }
  }

  return smoothstep(0.0, 1.0, clamp(light, 0.0, 1.0));
}

float cornerDarkness(vec3 p, vec3 direction) {
  float dark = 0.0;
  float weight = 1.0;

  for (int stepNumber = 1; stepNumber <= 5; stepNumber++) {
    float reach = 0.055 * float(stepNumber);
    dark += (reach - scene(p + direction * reach).x) * weight;
    weight *= 0.72;
  }

  return clamp(1.0 - 1.9 * dark, 0.0, 1.0);
}

vec3 lightUp(vec3 p, vec3 ray, float reach, float thing) {
  vec3 toLight = normalize(vec3(-0.55, 0.95, 0.62));
  vec3 lightColor = vec3(1.0, 0.95, 0.88) * 1.75;
  vec3 skyColor = vec3(0.66, 0.66, 0.92) * 0.80;
  vec3 groundColor = vec3(0.85, 0.70, 0.80) * 0.35;

  if (film == SEA) {
    toLight = normalize(vec3(-0.40, 0.75, 0.85));
    lightColor = vec3(1.0, 0.78, 0.62) * 2.3;
    skyColor = vec3(0.72, 0.58, 0.78) * 0.80;
  }

  if (film == TRAIN) {
    toLight = normalize(vec3(-0.45, 0.70, 0.75));
    lightColor = vec3(1.0, 0.90, 0.74) * 2.3;
    skyColor = vec3(0.62, 0.74, 0.88) * 0.75;
  }

  if (film == SNOW) {
    toLight = normalize(vec3(-0.60, 0.80, 0.50));
    lightColor = vec3(0.56, 0.66, 1.0) * 1.05;
    skyColor = vec3(0.34, 0.40, 0.78) * 0.62;
    groundColor = vec3(0.4, 0.45, 0.8) * 0.25;
  }

  vec4 painted = paintOf(thing, p);
  vec3 direction = surfaceDirection(p, reach);
  float shade = cornerDarkness(p, direction);
  float facing = max(dot(direction, toLight), 0.0);
  float shadow = 0.0;

  isOutside = p.z < -2.0;

  if (facing > 0.0) {
    shadow = softShadow(p + direction * 0.012, toLight);
  }

  isOutside = false;

  vec3 light = lightColor * facing * shadow;
  light += skyColor * (0.55 + 0.45 * direction.y) * shade;
  light += groundColor * max(-direction.y * 0.5 + 0.5, 0.0) * shade;
  vec3 seen = painted.rgb * light;

  // Soft shine: the marble and the cup are glazed, the rest is matt.
  float glaze = 0.10;
  float sharpness = 24.0;

  if (thing < 2.5 && thing > 1.5 || thing > 62.5 && thing < 63.5) {
    glaze = 0.9;
    sharpness = 120.0;
  }

  vec3 halfway = normalize(toLight - ray);
  seen += lightColor * glaze * pow(max(dot(direction, halfway), 0.0), sharpness) * shadow * 0.5;
  float edge = pow(1.0 - max(dot(direction, -ray), 0.0), 4.0);
  seen += skyColor * edge * 0.30 * shade * glaze * 3.0;

  // The lamp in the hut falls on the snow in front of it.
  if (film == SNOW) {
    vec3 lamp = vec3(0.85, 0.75, 1.05);
    vec3 toLamp = lamp - p;
    float lampReach = length(toLamp);
    float warm = max(dot(direction, toLamp / lampReach), 0.0) / (0.35 + lampReach * lampReach * 1.6);
    seen += painted.rgb * vec3(1.0, 0.56, 0.22) * warm * 3.2;
  }

  return mix(seen, painted.rgb, clamp(painted.a, 0.0, 1.0)) * max(painted.a, 1.0);
}

vec3 look(vec2 dot_) {
  vec2 screen = (dot_ * 2.0 - pictureSize) / pictureSize.y;
  vec3 forward = normalize(cameraGoal - cameraPlace);
  vec3 side = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 above = cross(side, forward);
  float lens = 3.7;

  if (film != MARBLE) {
    lens = 2.6;
  }

  vec3 ray = normalize(forward * lens + side * screen.x + above * screen.y);
  float reach = 0.5;
  float thing = -1.0;

  for (int stepNumber = 0; stepNumber < 170; stepNumber++) {
    vec2 near = scene(cameraPlace + ray * reach);

    if (near.x < 0.0006 * reach) {
      thing = near.y;
      break;
    }

    reach += near.x * 0.92;

    if (reach > 60.0) {
      break;
    }
  }

  vec3 air = paint(204, 188, 255) * 1.15;

  if (film == SNOW) {
    air = paint(70, 76, 146);
  }

  if (thing < 0.0) {
    return air;
  }

  vec3 seen = lightUp(cameraPlace + ray * reach, ray, reach, thing);

  if (film == MARBLE) {
    seen = mix(air, seen, exp(-pow(max(reach - 11.0, 0.0) * 0.085, 1.5)));
  }

  if (film == SNOW) {
    seen = mix(air * 0.8, seen, exp(-max(reach - 9.0, 0.0) * 0.045));
  }

  return seen;
}

// Flakes in four depths. Each falls a whole number of its own rounds.
float flakes(vec2 dot_) {
  float white = 0.0;

  for (int layer = 0; layer < 4; layer++) {
    float depth = float(layer);
    float cells = 5.0 + depth * 3.0;
    vec2 place = dot_ / pictureSize.x * cells;
    float rounds = 14.0 - depth * 2.0;
    place.y += time / LOOP * rounds;
    place.x += 0.35 * sin(2.0 * PI * time / LOOP + depth * 1.4 + place.y * 0.5);
    vec2 cell = floor(place);
    cell.y = mod(cell.y, rounds);
    float seed = cell.x * 17.0 + cell.y * 59.0 + depth * 131.0;
    vec2 middle = vec2(0.25 + 0.5 * chance(seed), 0.25 + 0.5 * chance(seed + 5.0));
    float size = 0.055 + 0.055 * chance(seed + 11.0);
    float softness = 0.05 + 0.05 * step(depth, 0.5);
    float flake = smoothstep(size + softness, size, length(fract(place) - middle));
    white += flake * step(0.74, chance(seed + 23.0)) * (0.80 - depth * 0.12);
  }

  return clamp(white, 0.0, 1.0);
}

void main() {
  vec3 seen = vec3(0.0);

  for (int across = 0; across < 3; across++) {
    for (int down = 0; down < 3; down++) {
      vec2 shift = (vec2(float(across), float(down)) - 1.0) / 3.0;
      seen += min(look(gl_FragCoord.xy + shift), vec3(3.0));
    }
  }

  seen /= 9.0;

  if (film == SNOW) {
    seen = mix(seen, vec3(0.92, 0.95, 1.0), flakes(gl_FragCoord.xy) * 0.85);
  }

  // Bright parts roll off softly, as on film.
  seen = seen * (1.0 + seen * 0.16) / (1.0 + seen * 0.62);
  seen = pow(seen * 1.12, vec3(1.0 / 2.2));
  vec2 corner = gl_FragCoord.xy / pictureSize - 0.5;
  seen *= 1.0 - 0.30 * dot(corner, corner);
  color = vec4(seen, 1.0);
}
