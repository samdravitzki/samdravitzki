### Infinite grid

To render a 2D grid that can be infinitely zoomed and scrolled

This project is a study done in collab with ChatGPT with the goal of
improving my skills at writing shaders.

Some issues with this shader

- when it reaches a zoom of ~6 the grid gets offset and not really sure why
- once the inner grid becomes the main grid there is a harsh jump in line thickness
- when the zoom gets too large (>50) the grid dissapears
- the offset in general doesn't feel like it works very intuitively

Overall to make this shader better it feels like it needs an actual use case
