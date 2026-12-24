/* Small shared state between the page and the 3D world. Kept free of
   three.js imports so the page text can paint before the 3D loads. */
export const world = {
  started: 0,   // performance.now() when the title card lifted
  ready: false, // set by the 3D world once its first frame has drawn
}
