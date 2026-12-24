#version 300 es

precision highp float;

uniform vec2 u_resolution;
uniform int u_octaves;
uniform float u_lacunarity;
uniform float u_gain;
uniform float u_base_amplitude;
uniform float u_base_frequency;
uniform vec2 u_offset;

out vec4 fragColor;


// Convert hsb/hsv color model to rgb color model (gemini)
vec3 hsv(vec3 hsvCol) {
    vec4 k = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 rgb = abs(fract(hsvCol.xxx + k.xyz) * 6.0 - k.www);
    return hsvCol.z * mix(k.xxx, clamp(rgb - k.xxx, 0.0, 1.0), hsvCol.y);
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

// Fractal brownian motion
float fbm(vec2 st, int octaves, float lacunarity, float gain, float base_frequency, float base_amplitude) {

    float result = 0.0;
    float frequency = base_frequency;
    float amplitude = base_amplitude;

    for (int i = 0; i < octaves; i++) {
        result += pnoise(st * frequency) * amplitude;
        frequency *= lacunarity;
        amplitude *= gain;
    }

    return result;
}

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;

    float result = fbm(st + u_offset, u_octaves, u_lacunarity, u_gain, u_base_frequency, u_base_amplitude);

    result = (result + 1.0) * 0.5;

    float hue = (result * 360.0 + 100.0) / 360.0;
    float sat = (result * 50.0 + 50.0) / 100.0;
    float bri = (result * 100.0) / 100.0;

    vec3 color = hsv(vec3(hue, sat, bri));

    fragColor = vec4(color, 1.0);
}