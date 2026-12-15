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
float random(vec2 x) {
    float y = fract(sin(dot(x, vec2(12.9898, 78.233))) * 50932.02193023);
    return y;
}

// Convert hsb/hsv color model to rgb color model (gemini)
vec3 hsv(vec3 hsvCol) {
    vec4 k = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 rgb = abs(fract(hsvCol.xxx + k.xyz) * 6.0 - k.www);
    return hsvCol.z * mix(k.xxx, clamp(rgb - k.xxx, 0.0, 1.0), hsvCol.y);
}

// Value noise implementation based on https://thebookofshaders.com/11/
float vnoise(in vec2 st) {

    vec2 i = floor(st);
    vec2 f = fract(st);

    float v0 = random(i);
    float v1 = random(i + vec2(1.0, 0.0));
    float v2 = random(i + vec2(0.0, 1.0));
    float v3 = random(i + vec2(1.0, 1.0));

    vec2 u = smoothstep(0.0, 1.0, f);

    float top = mix(v0, v1, u.x);
    float bottom = mix(v2, v3, u.x);
    float result = mix(top, bottom, u.y);

    return result;
}

vec2 randomGradient(in vec2 st) {
    st = vec2(dot(st, vec2(127.1, 311.7)), dot(st, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(st) * 43758.5453123);

}

// Gradient Noise by Inigo Quilez - iq/2013
// https://www.shadertoy.com/view/XdXGW8
float pnoise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);

    // cubic hermite lerp
    vec2 u = f * f * (3.0 - 2.0 * f);

    vec2 v0 = vec2(0.0, 0.0);
    vec2 v1 = vec2(1.0, 0.0);
    vec2 v2 = vec2(0.0, 1.0);
    vec2 v3 = vec2(1.0, 1.0);

    float top = mix(dot(randomGradient(i + v0), f - v0), dot(randomGradient(i + v1), f - v1), u.x);
    float bottom = mix(dot(randomGradient(i + v2), f - v2), dot(randomGradient(i + v3), f - v3), u.x);
    float bilerp = mix(top, bottom, u.y);

    return bilerp;
}

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;

    float result = pnoise(st * u_frequency + u_offset);

    // switch from -1 to 1 -> 0 to 1
    result = (result + 1.0) * 0.5;

    // apply amplitude
    result *= u_amplitude;

    float hue = (result * 36.0 + 100.0) / 360.0;
    float sat = (result * 50.0 + 50.0) / 100.0;
    float bri = (result * 50.0 + 10.0) / 100.0;

    vec3 color = hsv(vec3(hue, sat, bri));

    gl_FragColor = vec4(color, 1.0);
}