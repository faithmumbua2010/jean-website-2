import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Book, CoverWrapPanel } from "@/data/books";

export type BookshelfMode = "browse" | "focusing" | "inspect" | "returning";

type EngineCallbacks = {
  onSelect: (index: number) => void;
  onModeChange: (mode: BookshelfMode) => void;
  onTextureError: (message: string) => void;
};

type Dimensions = {
  width: number;
  height: number;
  depth: number;
};

type BookModel = {
  index: number;
  book: Book | undefined;
  dimensions: Dimensions;
  group: THREE.Group;
  idleGroup: THREE.Group;
  pickTarget: THREE.Mesh;
  textures: THREE.Texture[];
  homePosition: THREE.Vector3;
  homeQuaternion: THREE.Quaternion;
  homeYaw: number;
  hover: number;
  targetHover: number;
};

type PointerStart = {
  id: number;
  x: number;
  y: number;
};

const BOARD_THICKNESS = 0.08;
const BOOK_DISPLAY_GAP = 0.1;
const SHELF_EXTENSION = 8;
const FOCUS_SCALE = 1.26;
const FOCUS_FRAME_RATIO = 0.9;
const FOCUS_SECONDS = 0.72;
const RETURN_SECONDS = 0.62;
const FOCUS_CLEARANCE_MARGIN = 0.46;
const MYSTERY_PALETTE = {
  jacket: "#d8d0c0",
  spine: "#b8aa91",
  ink: "#39352e",
};

function damp(current: number, target: number, speed: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-speed * delta));
}

function easeInOutCubic(value: number) {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function phaseProgress(value: number, start: number, end: number) {
  return easeInOutCubic(
    THREE.MathUtils.clamp((value - start) / (end - start), 0, 1),
  );
}

function createTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
  maxLines: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lineCount = 0;

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > width && line) {
      context.fillText(line, x, y + lineCount * lineHeight, width);
      lineCount += 1;
      line = word;
      if (lineCount >= maxLines) return;
    } else {
      line = candidate;
    }
  }

  if (line && lineCount < maxLines) {
    context.fillText(line, x, y + lineCount * lineHeight, width);
  }
}

function makeFrontArtwork(
  book: Book | undefined,
  renderer: THREE.WebGLRenderer,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1536;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create book cover artwork.");

  const colors = book
    ? {
        jacket: book.jacketColor,
        spine: book.spineColor,
        ink: book.inkColor,
      }
    : MYSTERY_PALETTE;
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, colors.jacket);
  gradient.addColorStop(1, colors.spine);
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = colors.ink;
  context.globalAlpha = 0.55;
  context.lineWidth = 5;
  context.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);
  context.globalAlpha = 1;
  context.fillStyle = colors.ink;
  context.textAlign = "center";

  if (!book) {
    context.font = "220px Georgia, serif";
    context.fillText("?", canvas.width / 2, canvas.height * 0.53);
    context.font = "bold 30px Georgia, serif";
    context.fillText("A NEW STORY AWAITS", canvas.width / 2, canvas.height * 0.86);
  } else {
    context.font = "bold 29px Georgia, serif";
    context.fillText("JEAN D'AMOUR PRESS", canvas.width / 2, 136);
    context.font = "bold 78px Georgia, serif";
    drawWrappedText(
      context,
      book.title.toUpperCase(),
      canvas.width / 2,
      canvas.height * 0.49,
      canvas.width * 0.78,
      94,
      5,
    );
    context.font = "italic 42px Georgia, serif";
    context.fillText("Jean D'amour", canvas.width / 2, canvas.height * 0.82);
  }

  return createTexture(canvas, renderer);
}

function makeBackArtwork(
  book: Book | undefined,
  renderer: THREE.WebGLRenderer,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1536;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create book back-cover artwork.");

  const colors = book
    ? {
        jacket: book.jacketColor,
        spine: book.spineColor,
        ink: book.inkColor,
      }
    : MYSTERY_PALETTE;
  context.fillStyle = colors.jacket;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = colors.spine;
  context.lineWidth = 5;
  context.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);
  context.fillStyle = colors.ink;
  context.textAlign = "left";
  context.font = "bold 48px Georgia, serif";
  drawWrappedText(
    context,
    book?.title ?? "Coming soon",
    104,
    192,
    816,
    58,
    3,
  );
  context.font = "34px Georgia, serif";
  drawWrappedText(
    context,
    book?.synopsis[0] ?? "A new story is waiting to be discovered.",
    104,
    430,
    816,
    48,
    13,
  );
  context.font = "italic 32px Georgia, serif";
  context.fillText("Jean D'amour", 104, 1196);
  context.font = "bold 24px Arial, sans-serif";
  context.fillText("JEAN D'AMOUR PRESS", 104, 1380);

  return createTexture(canvas, renderer);
}

function makeSpineArtwork(
  book: Book | undefined,
  dimensions: Dimensions,
  renderer: THREE.WebGLRenderer,
) {
  const canvas = document.createElement("canvas");
  canvas.height = 1536;
  canvas.width = Math.round(
    canvas.height *
      ((dimensions.depth - 0.035) / (dimensions.height - 0.08)),
  );
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create book spine artwork.");

  const colors = book
    ? {
        jacket: book.spineColor,
        ink: book.inkColor,
      }
    : {
        jacket: MYSTERY_PALETTE.spine,
        ink: MYSTERY_PALETTE.ink,
      };
  context.fillStyle = colors.jacket;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = colors.ink;
  context.globalAlpha = 0.6;
  context.lineWidth = 4;
  const borderInset = Math.round(canvas.width * 0.055);
  context.strokeRect(
    borderInset,
    22,
    canvas.width - borderInset * 2,
    canvas.height - 44,
  );
  context.globalAlpha = 1;
  // A small printed rule sits above the vertically set title. It is part of
  // the spine texture, so it moves and shades with the actual book surface.
  context.strokeStyle = colors.ink;
  context.globalAlpha = 0.72;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(canvas.width * 0.22, 190);
  context.lineTo(canvas.width * 0.78, 190);
  context.stroke();
  context.globalAlpha = 1;
  context.save();
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(-Math.PI / 2);
  context.fillStyle = colors.ink;
  context.textAlign = "center";
  context.font = "bold 54px Georgia, serif";
  context.fillText(book?.title ?? "Coming soon", 0, -18, canvas.height - 130);
  context.font = "bold 25px Arial, sans-serif";
  context.fillText("JEAN D'AMOUR", 0, 34, canvas.height - 130);
  context.restore();

  return createTexture(canvas, renderer);
}

function makePageEdgeTexture(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the page-edge texture.");
  context.fillStyle = "#f3ead9";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(126, 104, 77, 0.2)";
  context.lineWidth = 2;
  for (let y = 8; y < canvas.height; y += 9) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }
  return createTexture(canvas, renderer);
}

function makeWoodTexture(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the shelf texture.");
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#9a6f4a");
  gradient.addColorStop(0.5, "#79563d");
  gradient.addColorStop(1, "#63452f");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let index = 0; index < 36; index += 1) {
    const y = index * 7 + Math.sin(index * 2.3) * 3;
    context.strokeStyle =
      index % 4 === 0
        ? "rgba(228, 185, 137, 0.22)"
        : "rgba(54, 35, 23, 0.12)";
    context.lineWidth = index % 4 === 0 ? 2 : 1;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(280, y - 5, 720, y + 6, canvas.width, y - 2);
    context.stroke();
  }
  return createTexture(canvas, renderer);
}

function fitCoverTexture(
  texture: THREE.Texture,
  targetAspect: number,
  renderer: THREE.WebGLRenderer,
) {
  const image = texture.image as { width?: number; height?: number } | undefined;
  if (!image?.width || !image.height) return;

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  const imageAspect = image.width / image.height;
  if (imageAspect > targetAspect) {
    texture.repeat.set(targetAspect / imageAspect, 1);
    texture.offset.x = (1 - texture.repeat.x) / 2;
  } else {
    texture.repeat.set(1, imageAspect / targetAspect);
    texture.offset.y = (1 - texture.repeat.y) / 2;
  }
  texture.needsUpdate = true;
}

/**
 * Maps one printed panel from a full-jacket source onto the corresponding
 * physical hardcover surface. Texture repeats give each panel independent UV
 * bounds while keeping all three panels sourced from the same supplied image.
 */
function cropWrapTexture(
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

function dimensionsFor(index: number): Dimensions {
  return {
    // A slightly broader trim gives the volumes the presence of substantial
    // hardcovers while preserving the original page-block depth.
    width: 2.22 + (index % 2) * 0.06,
    height: 3.08 + (index % 3) * 0.05,
    // A deep page block and corresponding boards make these feel like
    // substantial hardcovers rather than thin display mockups.
    depth: 0.78 + (index % 2) * 0.065,
  };
}

export class BookshelfEngine {
  readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  private readonly controls: OrbitControls;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly models: BookModel[] = [];
  private readonly pickTargets: THREE.Mesh[] = [];
  private readonly furniture = new THREE.Group();
  private readonly callbacks: EngineCallbacks;
  private readonly mediaQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  private readonly resizeObserver: ResizeObserver;
  private readonly container: HTMLElement;
  private readonly homeCameraPosition = new THREE.Vector3();
  private readonly homeCameraTarget = new THREE.Vector3();
  private readonly currentCameraTarget = new THREE.Vector3();
  private readonly focusCameraPosition = new THREE.Vector3();
  private readonly focusCameraTarget = new THREE.Vector3();
  private readonly focusStartCameraPosition = new THREE.Vector3();
  private readonly focusStartCameraTarget = new THREE.Vector3();
  private readonly transitionStartCameraPosition = new THREE.Vector3();
  private readonly transitionStartCameraTarget = new THREE.Vector3();
  private readonly returnStartBookPosition = new THREE.Vector3();
  private readonly returnStartBookQuaternion = new THREE.Quaternion();
  private readonly focusStartBookPosition = new THREE.Vector3();
  private readonly focusStartBookQuaternion = new THREE.Quaternion();
  private readonly focusBookQuaternion = new THREE.Quaternion();
  private readonly focusBookPosition = new THREE.Vector3();
  private focusStartBookScale = 1;
  private returnStartBookScale = 1;
  private shelfWidth = 0;
  private maxBookHeight = 0;
  private activeIndex = 0;
  private selectedIndex: number | null = null;
  private mode: BookshelfMode = "browse";
  private transitionProgress = 0;
  private pointerStart: PointerStart | null = null;
  private lastTimestamp = performance.now();
  private frameId = 0;
  private isDisposed = false;
  private reducedMotion = this.mediaQuery.matches;

  constructor(
    container: HTMLElement,
    books: Book[],
    activeIndex: number,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.activeIndex = activeIndex;
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.canvas = this.renderer.domElement;
    this.canvas.className = "bookshelf-3d__canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    this.canvas.tabIndex = -1;

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.canvas);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = !this.reducedMotion;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 14;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = Math.PI - 0.14;
    this.controls.zoomSpeed = 0.72;
    this.controls.rotateSpeed = 0.72;
    this.controls.target.set(0, 0, 0);
    this.controls.update();

    this.createLighting();
    this.scene.add(this.furniture);
    this.createModels(books);
    this.createShelf();
    this.handleResize();
    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(container);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    this.canvas.addEventListener("pointerup", this.handlePointerUp);
    this.canvas.addEventListener("pointercancel", this.handlePointerCancel);
    this.canvas.addEventListener("pointerleave", this.handlePointerLeave);
    window.addEventListener("keydown", this.handleWindowKeyDown);
    this.mediaQuery.addEventListener("change", this.handleMotionChange);
    this.frameId = requestAnimationFrame(this.animate);
  }

  private createLighting() {
    this.scene.add(new THREE.HemisphereLight(0xfff4e4, 0x594531, 1.75));

    const keyLight = new THREE.DirectionalLight(0xffefd8, 3.1);
    keyLight.position.set(-4.5, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1536, 1536);
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.bias = -0.00035;
    keyLight.shadow.radius = 5;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdce6f1, 1.15);
    fillLight.position.set(4, 3, 5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf4d9b3, 1.35);
    rimLight.position.set(1, 5, -4);
    this.scene.add(rimLight);
  }

  private createModels(books: Book[]) {
    const volumes: Array<Book | undefined> = [...books, undefined];
    const dimensions = volumes.map((_, index) => dimensionsFor(index));
    this.maxBookHeight = Math.max(...dimensions.map((item) => item.height));

    volumes.forEach((book, index) => {
      const size = dimensions[index];
      const homePosition = new THREE.Vector3(0, size.height / 2, 0);
      const homeYaw = 0;
      const homeQuaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0, homeYaw, 0),
      );
      const model = this.createBookModel(
        book,
        index,
        size,
        homePosition,
        homeQuaternion,
        homeYaw,
      );
      this.models.push(model);
      this.pickTargets.push(model.pickTarget);
      this.scene.add(model.group);
    });

    this.layoutModels(this.activeIndex, true);
  }

  private layoutModels(activeIndex: number, snap = false) {
    const activeModel = this.models[activeIndex];
    if (!activeModel) return;

    const spineWidths = this.models.reduce(
      (total, model) => total + model.dimensions.depth,
      0,
    );
    const widestCoverExtra = Math.max(
      ...this.models.map(
        (model) => model.dimensions.width - model.dimensions.depth,
      ),
    );
    this.shelfWidth =
      spineWidths +
      widestCoverExtra +
      BOOK_DISPLAY_GAP * Math.max(0, this.models.length - 1);

    const displayOrder = [
      activeModel,
      ...this.models.filter((model) => model !== activeModel),
    ];
    const rowWidth = displayOrder.reduce(
      (total, model) =>
        total +
        (model === activeModel
          ? model.dimensions.width
          : model.dimensions.depth),
      0,
    ) + BOOK_DISPLAY_GAP * Math.max(0, displayOrder.length - 1);
    let cursor = -rowWidth / 2;

    displayOrder.forEach((model) => {
      const selected = model === activeModel;
      const displayWidth = selected
        ? model.dimensions.width
        : model.dimensions.depth;
      const x = cursor + displayWidth / 2 + this.shelfWidth * 0.2;
      cursor += displayWidth + BOOK_DISPLAY_GAP;

      model.homePosition.set(x, model.dimensions.height / 2, 0);
      model.homeYaw = selected ? 0 : Math.PI / 2;
      model.homeQuaternion.setFromEuler(
        new THREE.Euler(0, model.homeYaw, 0),
      );

      if (snap) {
        model.group.position.copy(model.homePosition);
        model.group.quaternion.copy(model.homeQuaternion);
      }
    });
  }

  private createBookModel(
    book: Book | undefined,
    index: number,
    dimensions: Dimensions,
    homePosition: THREE.Vector3,
    homeQuaternion: THREE.Quaternion,
    homeYaw: number,
  ): BookModel {
    const { width, height, depth } = dimensions;
    const textures: THREE.Texture[] = [];
    const group = new THREE.Group();
    group.name = `book-${index + 1}`;
    group.position.copy(homePosition);
    group.quaternion.copy(homeQuaternion);
    group.userData.bookIndex = index;

    const idleGroup = new THREE.Group();
    group.add(idleGroup);

    const palette = book
      ? {
          jacket: book.jacketColor,
          spine: book.spineColor,
        }
      : {
          jacket: MYSTERY_PALETTE.jacket,
          spine: MYSTERY_PALETTE.spine,
        };
    const boardMaterial = new THREE.MeshPhysicalMaterial({
      color: palette.jacket,
      roughness: 0.78,
      metalness: 0,
      sheen: 0.18,
      sheenColor: new THREE.Color(palette.spine),
      sheenRoughness: 0.85,
      clearcoat: 0.065,
      clearcoatRoughness: 0.72,
    });
    const pageDepth = depth - BOARD_THICKNESS * 2;
    const pageGeometry = new RoundedBoxGeometry(
      width - 0.105,
      height - 0.12,
      pageDepth,
      4,
      0.025,
    );
    const pageMaterial = new THREE.MeshStandardMaterial({
      color: "#f0e7d6",
      roughness: 0.96,
      metalness: 0,
    });
    const pageBlock = new THREE.Mesh(pageGeometry, pageMaterial);
    pageBlock.name = "paper-block";
    pageBlock.castShadow = true;
    pageBlock.receiveShadow = true;
    idleGroup.add(pageBlock);

    const edgeTexture = makePageEdgeTexture(this.renderer);
    textures.push(edgeTexture);
    const pageEdge = new THREE.Mesh(
      new THREE.PlaneGeometry(pageDepth - 0.025, height - 0.16),
      new THREE.MeshStandardMaterial({
        map: edgeTexture,
        roughness: 0.93,
      }),
    );
    pageEdge.name = "page-edge-detail";
    pageEdge.position.set(width / 2 - 0.052, 0, 0);
    pageEdge.rotation.y = Math.PI / 2;
    idleGroup.add(pageEdge);

    const boardGeometry = new RoundedBoxGeometry(
      width,
      height,
      BOARD_THICKNESS,
      4,
      0.028,
    );
    const boardOffset = pageDepth / 2 + BOARD_THICKNESS / 2;
    const frontBoard = new THREE.Mesh(boardGeometry, boardMaterial);
    frontBoard.name = "front-hardcover";
    frontBoard.position.z = boardOffset;
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;
    idleGroup.add(frontBoard);

    const backBoard = new THREE.Mesh(boardGeometry, boardMaterial.clone());
    backBoard.name = "back-hardcover";
    backBoard.position.z = -boardOffset;
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    idleGroup.add(backBoard);

    const spineMaterial = new THREE.MeshPhysicalMaterial({
      color: palette.spine,
      roughness: 0.76,
      metalness: 0,
      clearcoat: 0.05,
      clearcoatRoughness: 0.78,
    });
    const spineWidth = 0.14;
    const spine = new THREE.Mesh(
      new RoundedBoxGeometry(
        spineWidth,
        height - 0.015,
        depth + 0.012,
        4,
        0.03,
      ),
      spineMaterial,
    );
    spine.name = "spine";
    spine.position.x = -width / 2 + spineWidth / 2 - 0.015;
    spine.castShadow = true;
    spine.receiveShadow = true;
    idleGroup.add(spine);

    const frontTexture = makeFrontArtwork(book, this.renderer);
    const backTexture = makeBackArtwork(book, this.renderer);
    const spineTexture = makeSpineArtwork(book, dimensions, this.renderer);
    textures.push(frontTexture, backTexture, spineTexture);

    const artworkWidth = width - 0.09;
    const artworkHeight = height - 0.09;
    const frontMaterial = new THREE.MeshPhysicalMaterial({
      map: frontTexture,
      color: 0xffffff,
      roughness: 0.7,
      metalness: 0,
      clearcoat: 0.045,
      clearcoatRoughness: 0.68,
    });
    const frontArtwork = new THREE.Mesh(
      new THREE.PlaneGeometry(artworkWidth, artworkHeight),
      frontMaterial,
    );
    frontArtwork.name = "front-cover-artwork";
    frontArtwork.position.z = depth / 2 + 0.002;
    frontArtwork.castShadow = true;
    idleGroup.add(frontArtwork);

    const backMaterial = new THREE.MeshPhysicalMaterial({
      map: backTexture,
      roughness: 0.76,
      clearcoat: 0.025,
      clearcoatRoughness: 0.8,
    });
    const backArtwork = new THREE.Mesh(
      new THREE.PlaneGeometry(artworkWidth, artworkHeight),
      backMaterial,
    );
    backArtwork.name = "back-cover-artwork";
    backArtwork.position.z = -depth / 2 - 0.002;
    backArtwork.rotation.y = Math.PI;
    idleGroup.add(backArtwork);

    const spineArtworkMaterial = new THREE.MeshPhysicalMaterial({
      map: spineTexture,
      roughness: 0.74,
      clearcoat: 0.04,
      clearcoatRoughness: 0.78,
    });
    const spineArtwork = new THREE.Mesh(
      new THREE.PlaneGeometry(depth - 0.035, height - 0.08),
      spineArtworkMaterial,
    );
    spineArtwork.name = "spine-artwork";
    spineArtwork.position.x = -width / 2 - 0.004;
    spineArtwork.rotation.y = -Math.PI / 2;
    idleGroup.add(spineArtwork);

    if (book) {
      const loader = new THREE.TextureLoader();
      loader.load(
        book.coverWrap?.source ?? book.cover,
        (texture) => {
          if (this.isDisposed) {
            texture.dispose();
            return;
          }
          if (book.coverWrap) {
            const front = cropWrapTexture(
              texture,
              book.coverWrap.front,
              this.renderer,
            );
            const back = cropWrapTexture(
              texture,
              book.coverWrap.back,
              this.renderer,
            );
            const spine = cropWrapTexture(
              texture,
              book.coverWrap.spine,
              this.renderer,
            );
            frontMaterial.map = front;
            backMaterial.map = back;
            spineArtworkMaterial.map = spine;
            textures.push(texture, front, back, spine);
          } else {
            fitCoverTexture(texture, artworkWidth / artworkHeight, this.renderer);
            frontMaterial.map = texture;
            textures.push(texture);
          }
          frontMaterial.needsUpdate = true;
          backMaterial.needsUpdate = true;
          spineArtworkMaterial.needsUpdate = true;
        },
        undefined,
        () => {
          if (!this.isDisposed) {
            this.callbacks.onTextureError(
              `Could not load the cover artwork for “${book.title}”; a generated cover is shown instead.`,
            );
          }
        },
      );
    }

    const pickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth + 0.06),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
      }),
    );
    pickTarget.name = `pick-book-${index + 1}`;
    pickTarget.userData.bookIndex = index;
    idleGroup.add(pickTarget);

    return {
      index,
      book,
      dimensions,
      group,
      idleGroup,
      pickTarget,
      textures,
      homePosition,
      homeQuaternion,
      homeYaw,
      hover: 0,
      targetHover: 0,
    };
  }

  private createShelf() {
    const woodTexture = makeWoodTexture(this.renderer);
    woodTexture.wrapS = THREE.RepeatWrapping;
    woodTexture.wrapT = THREE.RepeatWrapping;
    const woodMaterial = new THREE.MeshStandardMaterial({
      map: woodTexture,
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0,
    });
    const darkWoodMaterial = new THREE.MeshStandardMaterial({
      map: woodTexture,
      color: "#b07b52",
      roughness: 0.76,
      metalness: 0,
    });
    const shelfWidth = this.shelfWidth + SHELF_EXTENSION;
    woodTexture.repeat.set(shelfWidth / 3, 1);
    woodTexture.needsUpdate = true;
    const shelfDepth = 1.2;

    const shelf = new THREE.Mesh(
      new RoundedBoxGeometry(shelfWidth, 0.2, shelfDepth, 5, 0.045),
      woodMaterial,
    );
    shelf.name = "continuous-hardwood-shelf";
    shelf.position.set(0, -0.1, 0.02);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    this.furniture.add(shelf);

    // A raised front fascia gives the continuous shelf a credible solid-wood
    // profile instead of leaving the books on a floating plank.
    const fascia = new THREE.Mesh(
      new RoundedBoxGeometry(shelfWidth + 0.04, 0.28, 0.16, 4, 0.03),
      darkWoodMaterial,
    );
    fascia.name = "shelf-front-fascia";
    fascia.position.set(0, -0.25, shelfDepth / 2 - 0.06);
    fascia.castShadow = true;
    fascia.receiveShadow = true;
    this.furniture.add(fascia);

    const highlightRail = new THREE.Mesh(
      new RoundedBoxGeometry(shelfWidth - 0.04, 0.038, 0.055, 3, 0.012),
      new THREE.MeshStandardMaterial({ color: "#d6a276", roughness: 0.65 }),
    );
    highlightRail.name = "shelf-edge-highlight";
    highlightRail.position.set(0, 0.015, shelfDepth / 2 - 0.025);
    this.furniture.add(highlightRail);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 18),
      new THREE.ShadowMaterial({ color: 0x392718, opacity: 0.18 }),
    );
    floor.name = "soft-ground-shadow";
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.4;
    floor.receiveShadow = true;
    this.furniture.add(floor);
  }

  /**
   * Keep the focused book far enough in front of the shelf to rotate without
   * clipping a neighbouring volume. This is derived from the scaled depth so
   * the transition remains safe when new, thicker books are added.
   */
  private getFocusPosition(model: BookModel, target: THREE.Vector3) {
    return target.set(
      0,
      model.dimensions.height / 2,
      Math.max(
        0.96,
        model.dimensions.depth * FOCUS_SCALE + FOCUS_CLEARANCE_MARGIN,
      ),
    );
  }

  private updateFocusedTargets(model: BookModel) {
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    this.camera.aspect = width / height;
    this.camera.fov = width < 600 ? 35 : width < 900 ? 33 : 31;
    this.camera.updateProjectionMatrix();
    this.getFocusPosition(model, this.focusBookPosition);
    this.focusCameraTarget.copy(this.focusBookPosition);
    const verticalFov = THREE.MathUtils.degToRad(this.camera.fov);
    const distance =
      (model.dimensions.height * FOCUS_SCALE) /
      (2 * Math.tan(verticalFov / 2) * FOCUS_FRAME_RATIO);
    this.focusCameraPosition.set(
      this.focusCameraTarget.x - distance * 0.075,
      this.focusCameraTarget.y + distance * 0.025,
      this.focusCameraTarget.z + distance,
    );
    this.controls.minDistance = Math.max(3, distance * 0.48);
    this.controls.maxDistance = distance + 6;
  }

  private handleResize = () => {
    if (this.isDisposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const mobile = width < 700;
    const dprCap = mobile ? 1.4 : 1.75;
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, dprCap),
    );
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.fov = mobile ? 35 : width < 1000 ? 33 : 31;
    this.camera.near = 0.1;
    this.camera.far = 80;
    this.camera.updateProjectionMatrix();

    const verticalFov = THREE.MathUtils.degToRad(this.camera.fov);
    const horizontalFov =
      2 * Math.atan(Math.tan(verticalFov / 2) * this.camera.aspect);
    const verticalDistance =
      (this.maxBookHeight + 0.9) / (2 * Math.tan(verticalFov / 2));
    const horizontalDistance =
      (this.shelfWidth + SHELF_EXTENSION + 0.8) /
      (2 * Math.tan(horizontalFov / 2));
    const browseDistance = Math.max(verticalDistance, horizontalDistance) * 1.08;
    this.homeCameraTarget.set(0, this.maxBookHeight * 0.49, 0);
    this.homeCameraPosition.set(
      0,
      this.homeCameraTarget.y + browseDistance * 0.065,
      browseDistance,
    );

    if (this.mode === "browse") {
      this.camera.position.copy(this.homeCameraPosition);
      this.camera.lookAt(this.homeCameraTarget);
      this.controls.target.copy(this.homeCameraTarget);
      this.currentCameraTarget.copy(this.homeCameraTarget);
      this.controls.update();
      this.controls.saveState();
    } else if (this.selectedIndex !== null) {
      this.updateFocusedTargets(this.models[this.selectedIndex]);
      if (this.mode === "inspect") {
        const direction = this.camera.position
          .clone()
          .sub(this.controls.target)
          .normalize();
        const distance = this.camera.position.distanceTo(this.controls.target);
        this.camera.position
          .copy(this.focusCameraTarget)
          .addScaledVector(direction, distance);
        this.controls.target.copy(this.focusCameraTarget);
        this.currentCameraTarget.copy(this.focusCameraTarget);
        this.controls.update();
        this.controls.saveState();
      }
    }
  };

  private handleMotionChange = (event: MediaQueryListEvent) => {
    this.reducedMotion = event.matches;
    this.controls.enableDamping = !this.reducedMotion;
    if (this.reducedMotion) {
      this.models.forEach((model) => {
        model.idleGroup.rotation.set(0, 0, 0);
      });
    }
  };

  private handlePointerMove = (event: PointerEvent) => {
    if (this.mode !== "browse") return;
    this.setPointer(event);
    const hit = this.raycastBook();
    this.models.forEach((model) => {
      model.targetHover = model.index === hit ? 1 : 0;
    });
    this.canvas.style.cursor = hit === null ? "default" : "pointer";
  };

  private handlePointerDown = (event: PointerEvent) => {
    if (this.mode !== "browse") return;
    this.pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  private handlePointerUp = (event: PointerEvent) => {
    if (!this.pointerStart || this.pointerStart.id !== event.pointerId) return;
    const distance = Math.hypot(
      event.clientX - this.pointerStart.x,
      event.clientY - this.pointerStart.y,
    );
    this.pointerStart = null;
    if (this.mode !== "browse" || distance > 7) return;
    this.setPointer(event);
    const index = this.raycastBook();
    if (index !== null) {
      // Selecting a volume updates the editorial panel. Pulling it forward is
      // deliberately a separate action so the shelf stays browsable.
      this.activeIndex = index;
      this.callbacks.onSelect(index);
    }
  };

  private handlePointerCancel = () => {
    this.pointerStart = null;
  };

  private handlePointerLeave = () => {
    if (this.mode !== "browse") return;
    this.models.forEach((model) => {
      model.targetHover = 0;
    });
    this.canvas.style.cursor = "default";
  };

  private handleWindowKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") this.returnToShelf();
    if (
      (event.key === "r" || event.key === "R") &&
      this.mode === "inspect"
    ) {
      this.controls.reset();
    }
  };

  private setPointer(event: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
  }

  private raycastBook() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.pickTargets, false)[0];
    return typeof hit?.object.userData.bookIndex === "number"
      ? (hit.object.userData.bookIndex as number)
      : null;
  }

  private focusBook(index: number) {
    if (this.mode !== "browse") return;
    const model = this.models[index];
    if (!model) return;
    this.activeIndex = index;
    this.selectedIndex = index;
    this.callbacks.onSelect(index);
    this.transitionProgress = 0;
    this.focusStartBookPosition.copy(model.group.position);
    this.focusStartBookQuaternion.copy(model.group.quaternion);
    this.focusStartBookScale = model.group.scale.x;
    this.focusStartCameraPosition.copy(this.camera.position);
    this.focusStartCameraTarget.copy(this.homeCameraTarget);
    this.currentCameraTarget.copy(this.homeCameraTarget);
    this.focusBookQuaternion.identity();
    this.updateFocusedTargets(model);
    this.mode = "focusing";
    this.callbacks.onModeChange(this.mode);
  }

  focusActiveBook() {
    this.focusBook(this.activeIndex);
  }

  setActiveIndex(index: number) {
    if (this.mode !== "browse") return;
    this.activeIndex = Math.max(0, Math.min(this.models.length - 1, index));
    this.layoutModels(this.activeIndex);
  }

  returnToShelf() {
    if (this.mode === "browse" || this.mode === "returning") return;
    if (this.selectedIndex === null) return;
    this.transitionStartCameraPosition.copy(this.camera.position);
    this.transitionStartCameraTarget.copy(
      this.mode === "inspect" ? this.controls.target : this.currentCameraTarget,
    );
    const model = this.models[this.selectedIndex];
    this.returnStartBookPosition.copy(model.group.position);
    this.returnStartBookQuaternion.copy(model.group.quaternion);
    this.returnStartBookScale = model.group.scale.x;
    this.controls.enabled = false;
    this.furniture.visible = true;
    this.models.forEach((entry) => {
      entry.group.visible = true;
    });
    this.mode = "returning";
    this.transitionProgress = 0;
    this.callbacks.onModeChange(this.mode);
  }

  private updateBrowse(delta: number, elapsed: number) {
    this.models.forEach((model) => {
      model.hover = damp(model.hover, model.targetHover, 12, delta);
      const active = model.index === this.activeIndex;
      const lift = (active ? 0.035 : 0) + model.hover * 0.085;
      model.group.position.set(
        damp(model.group.position.x, model.homePosition.x, 12, delta),
        damp(model.group.position.y, model.homePosition.y + lift, 12, delta),
        damp(model.group.position.z, model.hover * 0.025, 12, delta),
      );
      model.group.rotation.set(
        model.hover * -0.012,
        damp(model.group.rotation.y, model.homeYaw, 12, delta) +
          (this.reducedMotion
            ? 0
            : Math.sin(elapsed * 0.7 + model.index) * 0.003),
        model.hover * 0.014,
      );
    });
  }

  private updateFocus(delta: number) {
    if (this.selectedIndex === null) return;
    const model = this.models[this.selectedIndex];
    this.transitionProgress = Math.min(
      1,
      this.transitionProgress +
        delta / (this.reducedMotion ? 0.08 : FOCUS_SECONDS),
    );
    const progress = easeInOutCubic(this.transitionProgress);
    const focusedPosition = this.getFocusPosition(model, this.focusBookPosition);
    // Pull clear of the shelf first, then slide into the centre. A straight
    // diagonal can visually cut through an adjacent hardcover on a full shelf.
    const pullForward = phaseProgress(progress, 0, 0.36);
    const slideAcross = phaseProgress(progress, 0.26, 1);
    model.group.position.set(
      THREE.MathUtils.lerp(
        this.focusStartBookPosition.x,
        focusedPosition.x,
        slideAcross,
      ),
      THREE.MathUtils.lerp(
        this.focusStartBookPosition.y,
        focusedPosition.y,
        progress,
      ),
      THREE.MathUtils.lerp(
        this.focusStartBookPosition.z,
        focusedPosition.z,
        pullForward,
      ),
    );
    model.group.quaternion.slerpQuaternions(
      this.focusStartBookQuaternion,
      this.focusBookQuaternion,
      progress,
    );
    model.group.scale.setScalar(
      THREE.MathUtils.lerp(this.focusStartBookScale, FOCUS_SCALE, progress),
    );
    this.camera.position.lerpVectors(
      this.focusStartCameraPosition,
      this.focusCameraPosition,
      progress,
    );
    this.currentCameraTarget
      .copy(this.focusStartCameraTarget)
      .lerp(this.focusCameraTarget, progress);
    this.camera.lookAt(this.currentCameraTarget);
    this.furniture.visible = progress < 0.98;
    this.models.forEach((entry) => {
      entry.group.visible = progress < 0.98 || entry === model;
    });

    if (this.transitionProgress >= 1) {
      model.group.position.copy(focusedPosition);
      model.group.quaternion.copy(this.focusBookQuaternion);
      model.group.scale.setScalar(FOCUS_SCALE);
      this.camera.position.copy(this.focusCameraPosition);
      this.controls.target.copy(this.focusCameraTarget);
      this.currentCameraTarget.copy(this.focusCameraTarget);
      this.controls.update();
      this.controls.saveState();
      this.controls.enabled = true;
      this.mode = "inspect";
      this.callbacks.onModeChange(this.mode);
    }
  }

  private updateInspect(delta: number, elapsed: number) {
    if (this.selectedIndex === null) return;
    const model = this.models[this.selectedIndex];
    const idle = this.reducedMotion ? 0 : 1;
    const phase = elapsed * 0.62;
    model.idleGroup.position.y = Math.sin(phase) * 0.012 * idle;
    model.idleGroup.rotation.set(
      Math.sin(phase * 0.8) * 0.003 * idle,
      Math.sin(phase * 0.7) * 0.004 * idle,
      Math.sin(phase * 0.9) * 0.003 * idle,
    );
    this.controls.update(delta);
    this.currentCameraTarget.copy(this.controls.target);
  }

  private updateReturn(delta: number) {
    if (this.selectedIndex === null) return;
    const model = this.models[this.selectedIndex];
    this.transitionProgress = Math.min(
      1,
      this.transitionProgress + delta / (this.reducedMotion ? 0.08 : RETURN_SECONDS),
    );
    const progress = easeInOutCubic(this.transitionProgress);
    // Reverse the clearance path: move across while in front of the shelf,
    // then ease straight back into the original slot.
    const slideAcross = phaseProgress(progress, 0, 0.68);
    const settleOnShelf = phaseProgress(progress, 0.62, 1);
    model.group.position.set(
      THREE.MathUtils.lerp(
        this.returnStartBookPosition.x,
        model.homePosition.x,
        slideAcross,
      ),
      THREE.MathUtils.lerp(
        this.returnStartBookPosition.y,
        model.homePosition.y,
        progress,
      ),
      THREE.MathUtils.lerp(
        this.returnStartBookPosition.z,
        model.homePosition.z,
        settleOnShelf,
      ),
    );
    model.group.quaternion.slerpQuaternions(
      this.returnStartBookQuaternion,
      model.homeQuaternion,
      progress,
    );
    model.group.scale.setScalar(
      THREE.MathUtils.lerp(this.returnStartBookScale, 1, progress),
    );
    this.camera.position.lerpVectors(
      this.transitionStartCameraPosition,
      this.homeCameraPosition,
      progress,
    );
    this.currentCameraTarget
      .copy(this.transitionStartCameraTarget)
      .lerp(this.homeCameraTarget, progress);
    this.camera.lookAt(this.currentCameraTarget);

    if (this.transitionProgress >= 1) {
      model.group.position.copy(model.homePosition);
      model.group.quaternion.copy(model.homeQuaternion);
      model.group.scale.setScalar(1);
      model.idleGroup.position.set(0, 0, 0);
      model.idleGroup.rotation.set(0, 0, 0);
      this.camera.position.copy(this.homeCameraPosition);
      this.camera.lookAt(this.homeCameraTarget);
      this.controls.target.copy(this.homeCameraTarget);
      this.currentCameraTarget.copy(this.homeCameraTarget);
      this.selectedIndex = null;
      this.mode = "browse";
      this.callbacks.onModeChange(this.mode);
    }
  }

  private animate = (timestamp: number) => {
    if (this.isDisposed) return;
    this.frameId = requestAnimationFrame(this.animate);
    const delta = Math.min(Math.max((timestamp - this.lastTimestamp) / 1000, 0), 0.05);
    this.lastTimestamp = timestamp;

    if (this.mode === "browse") {
      this.updateBrowse(delta, timestamp / 1000);
    } else if (this.mode === "focusing") {
      this.updateFocus(delta);
    } else if (this.mode === "inspect") {
      this.updateInspect(delta, timestamp / 1000);
    } else {
      this.updateReturn(delta);
    }

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    if (this.isDisposed) return;
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.canvas.removeEventListener("pointercancel", this.handlePointerCancel);
    this.canvas.removeEventListener("pointerleave", this.handlePointerLeave);
    window.removeEventListener("keydown", this.handleWindowKeyDown);
    this.mediaQuery.removeEventListener("change", this.handleMotionChange);
    this.controls.dispose();

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      geometries.add(object.geometry);
      const meshMaterials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      meshMaterials.forEach((material) => {
        materials.add(material);
        Object.values(material).forEach((value) => {
          if (value instanceof THREE.Texture) textures.add(value);
        });
      });
    });
    this.models.forEach((model) => {
      model.textures.forEach((texture) => textures.add(texture));
    });
    textures.forEach((texture) => texture.dispose());
    materials.forEach((material) => material.dispose());
    geometries.forEach((geometry) => geometry.dispose());
    this.renderer.dispose();
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }
}
