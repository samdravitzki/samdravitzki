precision highp float;

uniform vec2 u_resolution;
uniform float u_zoom;
uniform vec2 u_offset;

const float TWO_PI = 6.28318530718;

/**
* How does the infinite zoom work?
*
* The core idea behind how the zoom works is that every time we
* double the zoom, we switch to a finer grid. So to make it feel
* infinite each time the zoom doubles the finer grid needs to fade
* in smoothly. 
*
* The key to transitioning between grids is to know how far we are
* between the points at which the current grid fills the viewport and 
* the finer grid fills the viewport. Where the amount of zoom required
* to fill the viewport with the finer grid is double the current one.
*
*
* To achieve this we use the logarithm base two of the zoom, which 
* gives us a value that increments by 1 each time the zoom doubles. 
* This then enables us to use fract on the log of the zoom giving us a 
* value that tells us exactly how far we are between the current value
* and its power of two. This value is then used to mix the grids.
*/
void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;

    // convert to centered coords
    uv = uv * 2.0 - 1.0;
    // apply transformations to uv
    uv = uv * (1.0 / u_zoom) + u_offset;

    // convert the constant input to logarithmic
    float logZoom = log2(u_zoom);
    // zoom level tells us how many times the zoom has doubled
    float zoomLevel = floor(logZoom);
    // zoom phase tells us how far we are between zoom levels
    float zoomPhase = fract(logZoom);

    // grid scale is the original zoom rounded to the nearest power of two
    // linking a grid to the constant input zoom

    float upperGridScale = exp2(zoomLevel);
    float lowerGridScale = upperGridScale * 2.0; // same as exp2(zoomLevel+1)

    vec2 currentGridCoords = floor(uv * upperGridScale);
    vec2 nextGridCoord = floor(uv * lowerGridScale);

    vec3 gridColor = vec3(
        fract(currentGridCoords.x * 0.25),
        fract(currentGridCoords.y * 0.25),
        0.0
    );
    vec3 childGridColor = vec3(
        fract(nextGridCoord.x * 0.25),
        fract(nextGridCoord.y * 0.25),
        0.0
    );

    vec3 color = mix(gridColor, childGridColor, zoomPhase);

    gl_FragColor = vec4(color, 1.0);
}