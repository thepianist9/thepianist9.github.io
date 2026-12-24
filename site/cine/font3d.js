import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'

// The page's display face (Barlow Condensed SemiBold) as a three.js Font,
// so point-cloud words match the headings set in CSS.
export function useDisplayFont() {
  const json = useLoader(TTFLoader, 'fonts/BarlowCondensed-SemiBold.ttf')
  return useMemo(() => new Font(json), [json])
}
