import type { Element, Root } from 'hast'
import { visit } from 'unist-util-visit'

interface ImageMetadata {
  src: string
  alt?: string
  width?: number
  height?: number
  blurDataURL?: string
}

// Store collected images globally (you might want to use a proper cache in production)
declare global {
  var __collectedImages: Map<string, ImageMetadata[]> | undefined
}

if (typeof global !== 'undefined' && !global.__collectedImages) {
  global.__collectedImages = new Map()
}

export function rehypePostCollectImage() {
  return (tree: Root, file: { data: { [key: string]: any } }) => {
    const images: ImageMetadata[] = []

    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'img' && node.properties) {
        const src = String(node.properties.src || '')
        const alt = String(node.properties.alt || '')

        if (src) {
          images.push({
            src,
            alt: alt || undefined,
            // You could add more image processing here
            // like blurDataURL generation, width/height detection, etc.
          })
        }
      }
    })

    // Store images in file data for later use
    file.data.images = images

    // Also store globally if needed
    if (global.__collectedImages && (file as any).history?.[0]) {
      global.__collectedImages.set((file as any).history[0], images)
    }
  }
}

// Utility function to get images for a specific file
export function getImagesForFile(filePath: string): ImageMetadata[] {
  if (global.__collectedImages) {
    return global.__collectedImages.get(filePath) || []
  }
  return []
}