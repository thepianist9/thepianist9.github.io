import { HalfFloatType, UnsignedByteType } from 'three'

/* Which buffer type the post-processing can use. Real GPUs render 16-bit
   float targets, which let emissive colours go past white and bloom in
   their own hue. Software renderers (SwiftShader, llvmpipe) draw float
   targets black, so they fall back to 8-bit and lose the glow, not the page. */
export function bufferType(gl) {
  try {
    const ctx = gl.getContext()
    const info = ctx.getExtension('WEBGL_debug_renderer_info')
    const name = info ? String(ctx.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    const soft = /swiftshader|llvmpipe|software|basic render/i.test(name)
    const half = ctx.getExtension('EXT_color_buffer_half_float') || ctx.getExtension('EXT_color_buffer_float')
    return !soft && half ? HalfFloatType : UnsignedByteType
  } catch { return UnsignedByteType }
}
