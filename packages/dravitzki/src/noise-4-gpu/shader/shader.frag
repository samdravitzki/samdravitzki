precision highp float;

uniform vec2 u_resolution;
uniform float u_tile_count;

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;

    st *= u_tile_count;
    st = fract(st);

    vec3 color = vec3(st, 0.0);

    gl_FragColor = vec4(color, 1.0);
}