### Noise 2 on the GPU

Recreation of the noise-2 project but implemented as a shader using webgl.

The purpose of this is to build an understanding of how fast the GPU is via a tangible example. The original implementation
of this perlin noise texture was implemented on the cpu and is very slow. The process only renders
a single line of 100 samples each frame and struggles sometimes going below 30fps.

I expect that by coverting that rednering this pattern I will be able to render the noise at a
much higher resolution. It should be quick enough that the entire texture can be calculated
each frame making actions such as changing the parameters more useful as the result will be
instant.
