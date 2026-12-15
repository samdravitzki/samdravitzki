precision highp float;

uniform vec2 u_resolution;
uniform float u_tile_count;

// Convert hsb/hsv color model to rgb color model (gemini)
vec3 hsv(vec3 hsvCol) {
    vec4 k = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 rgb = abs(fract(hsvCol.xxx + k.xyz) * 6.0 - k.www);
    return hsvCol.z * mix(k.xxx, clamp(rgb - k.xxx, 0.0, 1.0), hsvCol.y);
}

const float TWO_PI = 6.28318530718;

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;

    st *= u_tile_count;
    st = fract(st);

    vec2 toCenter = st - vec2(0.5);
    float angle = atan(toCenter.x, toCenter.y);
    float radius = length(toCenter) * 2.0;

    vec3 color = hsv(vec3((angle / TWO_PI) + 0.5, radius, 1.0));

    gl_FragColor = vec4(color, 1.0);
}