#version 300 es

precision highp float;

uniform vec2 u_resolution;
uniform float u_zoom;
uniform float u_base;
uniform vec2 u_offset;

out vec4 fragColor;

float gridLine(vec2 gridCoord, float lineWidthPixels, float smoothness){
    vec2 cellCoord = fract(gridCoord);
    
    
    float lineDistanceX = min(cellCoord.x, 1.0 - cellCoord.x);
    float lineDistanceY = min(cellCoord.y, 1.0 - cellCoord.y);
    float lineDistance = min(lineDistanceX, lineDistanceY);

    // fwidth(lowerGridCoord.x) tells us how much the lowerGridCoord.x 
    // changes over one pixel. Therefore multiplying by 1.5 will give us
    // a two pixel line width.
    // NOTE: The line distance isn't used directly as it depends on the cell
    // coords which wrap each cell due to the fract causing undesirable artifacts.
    float lineWidthX = fwidth(gridCoord.x) * lineWidthPixels;
    float lineWidthY = fwidth(gridCoord.y) * lineWidthPixels;

    // use smoothstep to anti-alias
    float lineX = 1.0 - smoothstep(
        lineWidthX * smoothness, 
        lineWidthX * (1.0 + smoothness), 
        lineDistance
    );

    float lineY = 1.0 - smoothstep(
        lineWidthY * smoothness, 
        lineWidthY * (1.0 + smoothness), 
        lineDistance
    );
    
    // float lineX = step(lineDistance, lineWidthX);
    // float lineY = step(lineDistance, lineWidthY);

    float line = max(lineX, lineY);

    return line;
}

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
* 
* Comments on this shader are pretty mental :) 
*/
void main() {
    // centered uv + correct for aspect ratio
    // where y axis ranging from -1 to 1
    // and x axis following aspect ratio (based off the y axis)
    vec2 uv = gl_FragCoord.xy / u_resolution;
    uv = uv * 2.0 - 1.0;
    uv.x *= u_resolution.x / u_resolution.y;

    // change of base formula
    float logZoom = log2(u_zoom) / log2(u_base); // convert the constant input to logarithmic
    
    float zoomLevel = floor(logZoom); // zoom level tells us how many times the zoom has doubled
    
    float zoomPhase = fract(logZoom); // zoom phase tells us how far we are between zoom levels

    // Wrap zoom to minimise large number resulting in floating point errors
    float wrappedZoom = pow(u_base, zoomPhase);


    // grid scale is the original zoom rounded to the nearest power of two
    // linking a grid to the constant input zoom

    float upperGridScale = pow(u_base, zoomLevel);
    float lowerGridScale = upperGridScale * u_base; // same as exp2(zoomLevel+1)

    vec2 upperGridOffset = fract(u_offset * upperGridScale);
    vec2 lowerGridOffset = fract(u_offset * lowerGridScale);

    // apply transformations to upper and lower grid
    vec2 upperGridCoord = uv / wrappedZoom + upperGridOffset; // pos of frag in parent cell
    vec2 lowerGridCoord = uv * (u_base / wrappedZoom) + lowerGridOffset; // pos of frag in child cell


    float blend = smoothstep(0.0, 1.0, zoomPhase);

    // float line = max(lineX, lineY);
    float upperGridline = gridLine(upperGridCoord, 2.0, 0.2);
    float lowerGridline = gridLine(lowerGridCoord, 1.0, 0.2);

    float line = max(upperGridline, (lowerGridline * 0.6) * blend);
    vec3 color = vec3(line);

    // gamma correction
    color = pow(color, vec3(1.0 / 2.2));

    fragColor = vec4(color, 1.0);

}