#version 300 es

precision highp float;

uniform vec2 u_resolution;
uniform float u_tile_count;

out vec4 fragColor;

vec2 randomVector(in vec2 st) {
    st = vec2(dot(st, vec2(127.1, 311.7)), dot(st, vec2(269.5, 183.3)));
    return fract(sin(st) * 43758.5453123);
}

float worley(vec2 st, float tileCount) {
    vec2 tile = floor(st * tileCount);
    vec2 uv = fract(st * tileCount);

    float result = 1.0;

    for (int i = -1; i <= 1; i++) {
        for (int j = -1; j <= 1; j++) {
            vec2 neighbour = vec2(i, j);
            vec2 point = randomVector(neighbour + tile);

            float dist = length(neighbour + point - uv);

            result = min(dist, result);
        }
    }

    return result;
}

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;

    float result = worley(st, u_tile_count);

    vec3 color = vec3(result);

    fragColor = vec4(color, 1.0);
}