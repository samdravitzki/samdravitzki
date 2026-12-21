precision highp float;

uniform vec2 u_resolution;
uniform float u_zoom;
uniform float u_base;
uniform vec2 u_offset;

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
    uv = u_offset + uv / u_zoom;

    // change of base formula
    float logZoom = log2(u_zoom) / log2(u_base); // convert the constant input to logarithmic
    
    float zoomLevel = floor(logZoom); // zoom level tells us how many times the zoom has doubled
    
    float zoomPhase = fract(logZoom); // zoom phase tells us how far we are between zoom levels

    // grid scale is the original zoom rounded to the nearest power of two
    // linking a grid to the constant input zoom

    float upperGridScale = pow(u_base, zoomLevel);
    float lowerGridScale = upperGridScale * u_base; // same as exp2(zoomLevel+1)

    vec2 currentGridCoords = fract(uv * upperGridScale); // pos of frag in parent cell
    vec2 nextGridCoord = fract(uv * lowerGridScale); // pos of frag in child cell

    vec3 gridColor = vec3(
        fract(currentGridCoords.x * 0.25),
        fract(currentGridCoords.y * 0.25),
        0.2
    );
    vec3 childGridColor = vec3(
        fract(nextGridCoord.x * 0.25),
        fract(nextGridCoord.y * 0.25),
        0.2
    );

    vec3 color = mix(gridColor, childGridColor, zoomPhase);

    gl_FragColor = vec4(color, 1.0);
}