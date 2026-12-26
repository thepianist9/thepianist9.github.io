/* Small shared state between the page and the 3D world. Kept free of
   three.js imports so the page text can paint before the 3D loads. */
export const world = {
  started: 0,   // performance.now() when the title card lifted
  refresh: 60,  // frames per second the screen runs at, measured before the 3D starts
  ready: false, // set by the 3D world once its first frame has drawn
}

// Time the first frames, while there is only text on the page. The quicker
// ones show the screen's own pace; the slow ones are just the page loading.
export function measureRefresh() {
  const gaps = []
  let last = 0
  const tick = t => {
    if (last) gaps.push(t - last)
    last = t
    if (gaps.length < 30) return requestAnimationFrame(tick)
    gaps.sort((a, b) => a - b)
    world.refresh = 1000 / Math.max(4, gaps[7])
  }
  requestAnimationFrame(tick)
}
