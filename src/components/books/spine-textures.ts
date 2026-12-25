import * as THREE from "three";
import type { Book } from "@/data/books";

function createTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

/**
 * The supplied Unburied Dreams print spine is much narrower than the 3D
 * paperback's physical depth. Reusing its lettering would stretch it across
 * the wider mesh, so retain the cover art as atmosphere and typeset a spine
 * that has the correct proportions at the rendered size.
 */
export function createUnburiedSpineTexture(
  book: Book,
  source: HTMLImageElement,
  targetAspect: number,
  renderer: THREE.WebGLRenderer,
) {
  const canvas = document.createElement("canvas");
  canvas.height = 1536;
  canvas.width = Math.max(120, Math.round(canvas.height * targetAspect));
  const context = canvas.getContext("2d");
  if (!context || !book.coverWrap) {
    throw new Error("Could not create the Unburied Dreams spine texture.");
  }

  context.fillStyle = "#1b130f";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const { front } = book.coverWrap;
  // Start below the front-cover headline so no baked-in subtitle competes with
  // the clean, readable spine title rendered below.
  const cropY = source.height * 0.28;
  const cropHeight = source.height - cropY;
  const cropWidth = cropHeight * (canvas.width / canvas.height);
  const cropX =
    front.x * source.width + front.width * source.width * 0.2 - cropWidth / 2;
  context.drawImage(
    source,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const shade = context.createLinearGradient(0, 0, canvas.width, 0);
  shade.addColorStop(0, "rgba(14, 8, 6, 0.78)");
  shade.addColorStop(0.5, "rgba(29, 14, 9, 0.34)");
  shade.addColorStop(1, "rgba(14, 8, 6, 0.78)");
  context.fillStyle = shade;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "rgba(241, 220, 191, 0.52)";
  context.lineWidth = 3;
  context.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

  context.save();
  context.translate(canvas.width / 2, 0);
  context.rotate(Math.PI / 2);
  context.textBaseline = "middle";
  context.fillStyle = "#fff6e7";
  context.shadowColor = "rgba(0, 0, 0, 0.85)";
  context.shadowBlur = 5;

  const titleRoom = canvas.height - 180;
  const maximumTitleSize = Math.max(38, canvas.width * 0.43);
  context.font = `700 ${maximumTitleSize}px Arial, sans-serif`;
  const titleSize = Math.max(
    28,
    Math.min(
      maximumTitleSize,
      (maximumTitleSize * titleRoom) / context.measureText(book.title).width,
    ),
  );
  context.font = `700 ${titleSize}px Arial, sans-serif`;
  context.textAlign = "left";
  context.fillText(book.title, 92, 0, titleRoom);
  context.restore();

  return createTexture(canvas, renderer);
}
