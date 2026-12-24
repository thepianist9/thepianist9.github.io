import { Color, MeshPhysicalMaterial } from 'three'

/* The page's one 3D material language: tinted, slightly frosted glass, like
   the glass name in the hero and the webild panels. Every toy-like object
   (the industry models, the paper plane) is built from these three shades
   of one tint, so nothing reads as plastic next to the glass around it.

   main  — the tint, frosted, carries the shape
   light — almost clear, for windows, highlights and small details
   deep  — a deeper glass of the same tint, for wheels, bases and keels */
const WHITE = new Color('#ffffff')

export function glassSet(tint) {
  const c = new Color(tint)
  const base = {
    transparent: true,
    transmission: 1,
    thickness: 0.8,
    ior: 1.3,
    roughness: 0.22,             // frosted, like the backdrop-filter panels
    clearcoat: 1,
    clearcoatRoughness: 0.06,    // but with a crisp, glassy top coat
    envMapIntensity: 1.2,
    specularIntensity: 1,
  }
  return {
    main: new MeshPhysicalMaterial({
      ...base, color: c.clone().lerp(WHITE, 0.35),
      attenuationColor: c, attenuationDistance: 1.1,
    }),
    light: new MeshPhysicalMaterial({
      ...base, roughness: 0.08, color: c.clone().lerp(WHITE, 0.85),
      attenuationColor: c.clone().lerp(WHITE, 0.6), attenuationDistance: 3,
    }),
    deep: new MeshPhysicalMaterial({
      ...base, roughness: 0.3, transmission: 0.75, color: c.clone().multiplyScalar(0.55),
      attenuationColor: c.clone().multiplyScalar(0.4), attenuationDistance: 0.5,
    }),
  }
}
