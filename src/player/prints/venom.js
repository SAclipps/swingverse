// Crimson Gold print: Iron Spider logo on back
import { CanvasTexture } from 'three'
import ironSpiderLogo from '../../../art/people/ironspider.png'

let cachedTexture = null
let imgLoaded = false
let img = null

export function print() {
  if (cachedTexture) return cachedTexture

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const g = canvas.getContext('2d', { willReadFrequently: true })
  g.scale(1.024, 1.024)
  g.translate(58, 77)
  g.scale(.885, .935)

  // Dark crimson background for the suit
  g.fillStyle = '#3a0814'
  g.fillRect(0, 0, canvas.width, canvas.height)

  // Draw the Iron Spider logo if loaded
  if (imgLoaded && img) {
    const size = 400
    const x = (canvas.width / 1.024 - size) / 2
    const y = (canvas.height / 1.024 - size) / 2 + 100
    g.drawImage(img, x, y, size, size)
  } else if (!img) {
    // Load the image
    img = new Image()
    img.src = ironSpiderLogo
    img.onload = () => {
      imgLoaded = true
      if (cachedTexture) cachedTexture.needsUpdate = true
    }
  }

  const tex = new CanvasTexture(canvas)
  tex.flipY = false
  cachedTexture = tex
  return tex
}