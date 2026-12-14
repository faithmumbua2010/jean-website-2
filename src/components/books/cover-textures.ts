import * as THREE from "three";
import type { CoverWrapPanel } from "@/data/books";

export function cropCoverWrapTexture(
  source: THREE.Texture,
  panel: CoverWrapPanel,
  renderer: THREE.WebGLRenderer,
) {
  const texture = source.clone();
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(panel.width, panel.height);
  texture.offset.set(panel.x, 1 - panel.y - panel.height);
  texture.needsUpdate = true;
  return texture;
}
