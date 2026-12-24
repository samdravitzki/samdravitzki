precision highp float;

uniform vec2 u_resolution;
uniform float u_frequency;
uniform float u_amplitude;
uniform vec2 u_offset;

float random(float x) {
    float y = fract(sin(x) * 50932.02193023);
    return y;
}

// from https://thebookofshaders.com/10/
// outputs random number between 0 and 1
float random(vec2 x) {
    float y = fract(sin(dot(x, vec2(12.9898, 78.233))) * 50932.02193023);
    return y;
}

// Convert hsb/hsv color model to rgb color model (gemini)
vec3 hsb(vec3 hsvCol) {
    vec4 k = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 rgb = abs(fract(hsvCol.xxx + k.xyz) * 6.0 - k.www);
    return hsvCol.z * mix(k.xxx, clamp(rgb - k.xxx, 0.0, 1.0), hsvCol.y);
}

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;

    float rng = random(st);

    float hue = (rng * 36.0 + 100.0) / 360.0;
    float sat = (rng * 50.0 + 50.0) / 100.0;
    float bri = (rng * 50.0 + 10.0) / 100.0;

    vec3 color = hsb(vec3(hue, sat, bri));

    gl_FragColor = vec4(color, 1.0);
}