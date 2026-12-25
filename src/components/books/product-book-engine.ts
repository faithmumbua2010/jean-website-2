import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { cropCoverWrapTexture } from "@/components/books/cover-textures";
import { createUnburiedSpineTexture } from "@/components/books/spine-textures";
import type { Book, ReadingPage } from "@/data/books";

type PageModel = {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  curlProgress: number;
  curlDirection: 1 | -1;
};

type PageHit = {
  index: number;
  localX: number;
  uv?: THREE.Vector2;
  face?: number;
};

type PageTurn = {
  page: number;
  direction: 1 | -1;
  progress: number;
  dragging: boolean;
  settleTo: 1 | 0;
};

type PageDrag = {
  pointerId: number;
  startX: number;
  direction: 1 | -1;
};

type ProductBookCallbacks = {
  onPageChange: (page: number) => void;
  onTransitionChange: (transitioning: boolean) => void;
  onPageTurnChange: (turning: boolean) => void;
  onBookHover: (hovered: boolean) => void;
};

const BOOK_WIDTH = 3.18;
const BOOK_HEIGHT = 4.46;
const BOOK_DEPTH = 0.44;
const COVER_THICKNESS = 0.008;
const PAGE_WIDTH = BOOK_WIDTH - 0.07;
const PAGE_HEIGHT = BOOK_HEIGHT - 0.05;
const PAGE_THICKNESS = 0.008;
const PAGE_SEGMENTS_X = 48;
const PAGE_SEGMENTS_Y = 24;
// How tightly the page rolls while turning (higher = tighter curl).
const CURL_STRENGTH = 2.2;
// How much further the bottom corner leads than the top one (0 = straight roll).
const CURL_CORNER_BIAS = 0.45;
const HOVER_COVER_ANGLE = 0.16;
const ENTRY_DURATION = 0.48;
const ENTRY_START_Y = -1.05;

function damp(current: number, target: number, speed: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-speed * delta));
}

function createTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  return texture;
}

function createUnlockPageTexture(book: Book, renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1450;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the unlock page texture.");
  context.fillStyle = "#fffdf8";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const shade = context.createLinearGradient(0, 0, 400, 0);
  shade.addColorStop(0, "rgba(50,38,24,0.34)");
  shade.addColorStop(0.06, "rgba(50,38,24,0.2)");
  shade.addColorStop(0.3, "rgba(50,38,24,0.08)");
  shade.addColorStop(0.65, "rgba(50,38,24,0.025)");
  shade.addColorStop(1, "rgba(50,38,24,0)");
  context.fillStyle = shade;
  context.fillRect(0, 0, 400, canvas.height);
  const centerX = 540;
  context.textAlign = "center";
  context.fillStyle = "#8a7a62";
  context.font = "600 26px Arial, sans-serif";
  context.fillText("E N D   O F   P R E V I E W", centerX, 520);
  context.fillStyle = "#2b2622";
  context.font = "600 70px Georgia, serif";
  context.fillText("Unlock the rest", centerX, 640);
  context.fillText("of the story", centerX, 725);
  context.fillStyle = "rgba(43,38,34,0.35)";
  context.fillRect(centerX - 60, 775, 120, 3);
  context.fillStyle = "#4a433b";
  context.font = "italic 34px Georgia, serif";
  const lines = [
    "You have read the opening pages.",
    "The journey continues in the full book,",
    "available now on Amazon.",
  ];
  lines.forEach((line, i) => context.fillText(line, centerX, 850 + i * 52));
  const buttonWidth = 520;
  const buttonX = centerX - buttonWidth / 2;
  context.fillStyle = "#2b2622";
  context.beginPath();
  context.roundRect(buttonX, 1040, buttonWidth, 96, 48);
  context.fill();
  context.fillStyle = "#fffdf8";
  context.font = "600 32px Arial, sans-serif";
  context.fillText("Get the full book", centerX, 1099);
  context.fillStyle = "#8a7a62";
  context.font = "600 22px Arial, sans-serif";
  context.fillText(book.publicationInfo.toUpperCase(), centerX, 1330, 820);
  return createTexture(canvas, renderer);
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lineNumber = 0;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > width && line) {
      context.fillText(line, x, y + lineNumber * lineHeight);
      line = word;
      lineNumber += 1;
    } else {
      line = candidate;
    }
  }
  if (line) context.fillText(line, x, y + lineNumber * lineHeight);
  return y + (lineNumber + 1) * lineHeight;
}

function createReadingPageTexture(
  page: ReadingPage,
  pageNumber: number,
  renderer: THREE.WebGLRenderer,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1450;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a reading page texture.");

  context.fillStyle = "#f6eedf";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 18; y < canvas.height; y += 24) {
    context.strokeStyle = "rgba(117, 91, 58, 0.025)";
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }
  context.fillStyle = "#8d7354";
  context.font = "600 25px Arial, sans-serif";
  context.textAlign = "center";
  context.fillText(page.eyebrow?.toUpperCase() ?? "READING EDITION", 512, 112);
  context.strokeStyle = "rgba(92, 69, 44, 0.28)";
  context.beginPath();
  context.moveTo(210, 145);
  context.lineTo(814, 145);
  context.stroke();

  context.fillStyle = "#2e2a24";
  context.font = "600 61px Georgia, serif";
  const titleBottom = wrapText(context, page.title ?? "", 112, 260, 800, 74);

  context.textAlign = "left";
  context.font = "36px Georgia, serif";
  let cursor = titleBottom + 65;
  page.body.forEach((paragraph) => {
    cursor = wrapText(context, paragraph, 112, cursor, 800, 53) + 46;
  });
  if (page.quote) {
    context.fillStyle = "#70533b";
    context.font = "italic 38px Georgia, serif";
    wrapText(context, `“${page.quote}”`, 140, cursor + 12, 740, 52);
  }
  context.fillStyle = "#755b41";
  context.font = "600 25px Arial, sans-serif";
  context.textAlign = "center";
  context.fillText(String(pageNumber + 1).padStart(2, "0"), 512, 1360);
  return createTexture(canvas, renderer);
}

function createPdfPageTexture(
  page: ReadingPage,
  renderer: THREE.WebGLRenderer,
  side: "left" | "right",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 2900;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a PDF page texture.");
  context.fillStyle = "#fdfbf6";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const texture = createTexture(canvas, renderer);
  if (!page.image) return texture;

  const image = new Image();
  image.onload = () => {
    context.fillStyle = "#fdfbf6";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    const cropX = image.naturalWidth * 0.08;
    const cropW = image.naturalWidth * 0.84;
    const cropH = Math.min(
      image.naturalHeight,
      cropW * (canvas.height / canvas.width),
    );
    const cropY = (image.naturalHeight - cropH) / 2;
    context.drawImage(
      image,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    context.globalCompositeOperation = "multiply";
    context.drawImage(
      image,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    context.globalCompositeOperation = "source-over";

    const shadeWidth = 400;
    const shadeX = side === "left" ? canvas.width - shadeWidth : 0;
    const gutter = context.createLinearGradient(
      side === "left" ? canvas.width : 0,
      0,
      side === "left" ? canvas.width - shadeWidth : shadeWidth,
      0,
    );
    gutter.addColorStop(0, "rgba(50,38,24,0.34)");
    gutter.addColorStop(0.06, "rgba(50,38,24,0.2)");
    gutter.addColorStop(0.3, "rgba(50,38,24,0.08)");
    gutter.addColorStop(0.65, "rgba(50,38,24,0.025)");
    gutter.addColorStop(1, "rgba(50,38,24,0)");
    context.fillStyle = gutter;
    context.fillRect(shadeX, 0, shadeWidth, canvas.height);
    texture.needsUpdate = true;
  };
  image.onerror = () =>
    console.error(`Could not load book page image: ${page.image}`);
  image.src = page.image;
  return texture;
}

function createBackTexture(book: Book, renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1450;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a back-cover texture.");
  context.fillStyle = book.jacketColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = book.inkColor;
  context.globalAlpha = 0.55;
  context.lineWidth = 5;
  context.strokeRect(48, 48, 928, 1354);
  context.globalAlpha = 1;
  context.fillStyle = book.inkColor;
  context.textAlign = "left";
  context.font = "600 48px Georgia, serif";
  let cursor = wrapText(context, book.title, 105, 196, 810, 60) + 85;
  context.font = "34px Georgia, serif";
  cursor = wrapText(context, book.description, 105, cursor, 810, 50) + 72;
  context.font = "italic 38px Georgia, serif";
  wrapText(context, `“${book.quote}”`, 105, cursor, 810, 52);
  context.font = "600 23px Arial, sans-serif";
  context.fillText("JEAN D'AMOUR PRESS", 105, 1328);
  return createTexture(canvas, renderer);
}

function createSpineTexture(book: Book, renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 460;
  canvas.height = 1450;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a spine texture.");
  context.fillStyle = book.spineColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = book.inkColor;
  context.globalAlpha = 0.6;
  context.lineWidth = 4;
  context.strokeRect(22, 22, 416, 1406);
  context.globalAlpha = 1;
  context.save();
  context.translate(230, 725);
  context.rotate(-Math.PI / 2);
  context.textAlign = "center";
  context.fillStyle = book.inkColor;
  context.font = "600 51px Georgia, serif";
  context.fillText(book.title, 0, -18, 1300);
  context.font = "600 23px Arial, sans-serif";
  context.fillText(book.author.toUpperCase(), 0, 34, 1300);
  context.restore();
  return createTexture(canvas, renderer);
}

function createPaperMaterial(color = "#ffffff") {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.94,
    metalness: 0,
    emissive: color,
    emissiveIntensity: 0.08,
  });
}

function fitTextureToCover(
  texture: THREE.Texture,
  targetAspect: number,
  renderer: THREE.WebGLRenderer,
) {
  const image = texture.image as
    | { width?: number; height?: number }
    | undefined;
  if (!image?.width || !image.height) return;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  const sourceAspect = image.width / image.height;
  if (sourceAspect > targetAspect) {
    texture.repeat.set(targetAspect / sourceAspect, 1);
    texture.offset.x = (1 - texture.repeat.x) / 2;
  } else {
    texture.repeat.set(1, sourceAspect / targetAspect);
    texture.offset.y = (1 - texture.repeat.y) / 2;
  }
  texture.needsUpdate = true;
}

export class ProductBookEngine {
  readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  private readonly controls: OrbitControls;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly resizeObserver: ResizeObserver;
  private readonly bookRoot = new THREE.Group();
  private readonly cursorGroup = new THREE.Group();
  private readonly frontCoverPivot = new THREE.Group();
  private readonly pageModels: PageModel[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly callbacks: ProductBookCallbacks;
  private readonly reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  private entryProgress = this.reducedMotion.matches ? 1 : 0;
  private readonly targetCamera = new THREE.Vector3();
  private readonly openCameraTarget = new THREE.Vector3();
  private readonly openCameraPosition = new THREE.Vector3(0.1, 0.4, 9.2);
  private readonly closedCameraPosition = new THREE.Vector3(0.1, 0.52, 9.5);
  private readonly book: Book;
  private readonly pages: ReadingPage[];
  private frame = 0;
  private lastTime = performance.now();
  private targetOpen = 0;
  private openProgress = 0;
  private hoverCoverProgress = 0;
  private currentPage = 0;
  private turn: PageTurn | null = null;
  private pageDrag: PageDrag | null = null;
  private closingPages = false;
  private closeProgress = 0;
  private closeStartRotations: number[] = [];
  private closeStartCurlProgress: number[] = [];
  private closeStartCurlDirections: (1 | -1)[] = [];
  private transitioning = false;
  private cursorX = 0;
  private cursorY = 0;
  private cursorRotationX = 0;
  private cursorRotationY = 0;
  private bookHovered = false;
  private manualInspection = false;
  private disposed = false;
  private amazonPress: number | null = null;
  private magnifier = false;
  private lens?: HTMLDivElement;
  private pageImageSizes = new Map<string, { w: number; h: number }>();
  private spineBoard?: THREE.Mesh;

  constructor(
    container: HTMLElement,
    book: Book,
    callbacks: ProductBookCallbacks,
  ) {
    this.book = book;
    const readingPages: ReadingPage[] = book.readingPages?.length
      ? book.readingPages
      : book.synopsis.map((body, index) => ({
          eyebrow: `Chapter ${index + 1}`,
          title: index === 0 ? book.title : "A continuing story",
          body: [body],
        }));
    const hasImages = readingPages.some((page) => page.image);
    this.pages = hasImages
      ? [
          ...readingPages
            .filter((_, index) => index % 2 === 0)
            .map((page, index) => ({
              ...page,
              backImage: readingPages[index * 2 + 1]?.image,
            })),
          {
            eyebrow: "End of preview",
            title: "Continue reading",
            body: ["The full story is available on Amazon."],
          },
        ]
      : readingPages;
    this.callbacks = callbacks;
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.canvas = this.renderer.domElement;
    this.canvas.className = "product-book-3d__canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.canvas);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = !this.reducedMotion.matches;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 5.7;
    this.controls.maxDistance = 13;
    this.controls.minPolarAngle = 0.4;
    this.controls.maxPolarAngle = 2.5;
    this.controls.rotateSpeed = 0.58;
    this.controls.zoomSpeed = 0.65;
    this.controls.addEventListener("start", () => {
      this.manualInspection = true;
    });
    this.controls.addEventListener("end", () => {
      this.manualInspection = false;
      this.cursorX = 0;
      this.cursorY = 0;
    });

    this.createEnvironment();
    this.createBook();
    this.bookRoot.rotation.y = 0.4;
    this.bookRoot.rotation.z = Math.PI / 24;
    this.bookRoot.updateMatrixWorld(true);
    this.openCameraTarget.copy(
      this.bookRoot.localToWorld(new THREE.Vector3(-BOOK_WIDTH / 2, 0, 0)),
    );
    this.camera.position.copy(this.closedCameraPosition);
    this.targetCamera.set(0, 0.1, 0);
    this.camera.lookAt(this.targetCamera);
    this.controls.target.copy(this.targetCamera);
    this.controls.update();
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(container);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerleave", this.onPointerLeave);
    this.canvas.addEventListener("pointerdown", this.onPointerDown, true);
    this.canvas.addEventListener("pointerup", this.onPointerUp, true);
    this.canvas.addEventListener("pointercancel", this.onPointerCancel, true);
    this.frame = requestAnimationFrame(this.animate);
  }

  get pageCount() {
    return this.pages.length;
  }

  setOpen(open: boolean) {
    if (open && this.closingPages) return;
    if (this.targetOpen === Number(open) && !this.transitioning) return;
    this.targetOpen = Number(open);
    this.transitioning = true;
    this.controls.enabled = false;
    this.callbacks.onTransitionChange(true);
    if (!open) {
      const turnWasActive = this.turn !== null;
      this.turn = null;
      this.pageDrag = null;
      this.manualInspection = false;
      this.canvas.style.cursor = "default";
      if (turnWasActive) this.callbacks.onPageTurnChange(false);
      this.closingPages =
        this.currentPage > 0 ||
        turnWasActive ||
        this.pageModels.some(({ pivot }) => Math.abs(pivot.rotation.y) > 0.001);
      this.closeProgress = 0;
      this.closeStartRotations = this.pageModels.map(
        ({ pivot }) => pivot.rotation.y,
      );
      this.closeStartCurlProgress = this.pageModels.map(
        ({ curlProgress }) => curlProgress,
      );
      this.closeStartCurlDirections = this.pageModels.map(
        ({ curlDirection }) => curlDirection,
      );
    }
    this.setBookHovered(false);
  }

  nextPage() {
    if (
      this.targetOpen < 0.9 ||
      this.turn ||
      this.currentPage >= this.pages.length - 1
    )
      return;
    this.turn = {
      page: this.currentPage,
      direction: 1,
      progress: 0,
      dragging: false,
      settleTo: 1,
    };
    this.controls.enabled = false;
    this.callbacks.onPageTurnChange(true);
  }

  previousPage() {
    if (this.targetOpen < 0.9 || this.turn || this.currentPage <= 0) return;
    this.turn = {
      page: this.currentPage - 1,
      direction: -1,
      progress: 0,
      dragging: false,
      settleTo: 1,
    };
    this.controls.enabled = false;
    this.callbacks.onPageTurnChange(true);
  }

  private createEnvironment() {
    this.scene.add(new THREE.HemisphereLight(0xfff3df, 0x453628, 1.9));
    const key = new THREE.DirectionalLight(0xffead0, 3.1);
    key.position.set(-4, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -4;
    key.shadow.bias = -0.0003;
    key.shadow.radius = 5;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xc6d9ee, 1.25);
    rim.position.set(5, 3, -4);
    this.scene.add(rim);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 18),
      new THREE.ShadowMaterial({ color: 0x2d2118, opacity: 0.18 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -BOOK_HEIGHT / 2 - 0.62;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  private createBook() {
    this.scene.add(this.bookRoot);
    this.bookRoot.add(this.cursorGroup);
    const group = new THREE.Group();
    this.cursorGroup.add(group);

    const coverMaterial = new THREE.MeshPhysicalMaterial({
      color: this.book.jacketColor,
      roughness: 0.88,
      clearcoat: 0.02,
      clearcoatRoughness: 0.72,
      sheen: 0.06,
    });
    const coverGeometry = new RoundedBoxGeometry(
      BOOK_WIDTH,
      BOOK_HEIGHT,
      COVER_THICKNESS,
      3,
      0.003,
    );
    const backCover = new THREE.Mesh(coverGeometry, coverMaterial.clone());
    backCover.position.z = -BOOK_DEPTH / 2;
    backCover.castShadow = true;
    backCover.receiveShadow = true;
    group.add(backCover);

    const backTexture = this.book.coverWrap
      ? null
      : createBackTexture(this.book, this.renderer);
    const spineTexture = this.book.coverWrap
      ? null
      : createSpineTexture(this.book, this.renderer);
    if (backTexture) this.textures.push(backTexture);
    if (spineTexture) this.textures.push(spineTexture);
    const backArtworkMaterial = new THREE.MeshPhysicalMaterial({
      map: backTexture,
      roughness: 0.76,
      clearcoat: 0.015,
    });
    const backArtwork = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_WIDTH - 0.004, BOOK_HEIGHT - 0.004),
      backArtworkMaterial,
    );
    backArtwork.position.z = -BOOK_DEPTH / 2 - COVER_THICKNESS / 2 - 0.003;
    backArtwork.rotation.y = Math.PI;
    group.add(backArtwork);

    const spine = new THREE.Mesh(
      new RoundedBoxGeometry(
        0.03,
        BOOK_HEIGHT - 0.004,
        BOOK_DEPTH + COVER_THICKNESS * 2 - 0.004,
        3,
        0.004,
      ),
      new THREE.MeshPhysicalMaterial({
        color: this.book.spineColor,
        roughness: 0.84,
        clearcoat: 0.02,
      }),
    );
    spine.position.x = -BOOK_WIDTH / 2 + 0.015;
    spine.castShadow = true;
    this.spineBoard = spine;
    group.add(spine);
    const spineArtworkMaterial = new THREE.MeshStandardMaterial({
      map: spineTexture,
      roughness: 0.78,
    });
    const spineArtwork = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_DEPTH - 0.05, BOOK_HEIGHT - 0.1),
      spineArtworkMaterial,
    );
    spineArtwork.position.x = -BOOK_WIDTH / 2 - 0.024;
    spineArtwork.rotation.y = -Math.PI / 2;
    group.add(spineArtwork);

    const block = new THREE.Mesh(
      new RoundedBoxGeometry(
        BOOK_WIDTH - 0.05,
        BOOK_HEIGHT - 0.03,
        BOOK_DEPTH - COVER_THICKNESS * 2 - 0.03,
        5,
        0.01,
      ),
      createPaperMaterial(),
    );
    block.castShadow = true;
    block.receiveShadow = true;
    group.add(block);

    this.createPages(group);
    this.createFrontCover(
      group,
      coverGeometry,
      coverMaterial,
      backArtworkMaterial,
      spineArtworkMaterial,
    );
  }

  private createFrontCover(
    group: THREE.Group,
    coverGeometry: THREE.BufferGeometry,
    coverMaterial: THREE.Material,
    backMaterial: THREE.MeshPhysicalMaterial,
    spineMaterial: THREE.MeshStandardMaterial,
  ) {
    this.frontCoverPivot.position.set(-BOOK_WIDTH / 2, 0, 0);
    group.add(this.frontCoverPivot);
    const frontCover = new THREE.Mesh(coverGeometry, coverMaterial);
    frontCover.position.set(BOOK_WIDTH / 2, 0, BOOK_DEPTH / 2);
    frontCover.castShadow = true;
    frontCover.receiveShadow = true;
    this.frontCoverPivot.add(frontCover);

    const frontMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.84,
      clearcoat: 0.015,
      clearcoatRoughness: 0.82,
    });
    const artwork = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_WIDTH - 0.004, BOOK_HEIGHT - 0.004),
      frontMaterial,
    );
    artwork.position.set(
      BOOK_WIDTH / 2,
      0,
      BOOK_DEPTH / 2 + COVER_THICKNESS / 2 + 0.004,
    );
    artwork.castShadow = true;
    this.frontCoverPivot.add(artwork);

    const liner = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_WIDTH - 0.04, BOOK_HEIGHT - 0.04),
      new THREE.MeshStandardMaterial({
        color: 0x8a8a8a,
        emissive: 0xffffff,
        emissiveIntensity: 0.8,
        roughness: 0.9,
        toneMapped: false,
      }),
    );
    liner.position.set(
      BOOK_WIDTH / 2,
      0,
      BOOK_DEPTH / 2 - COVER_THICKNESS / 2 - 0.004,
    );
    liner.rotation.y = Math.PI;
    this.frontCoverPivot.add(liner);

    const loader = new THREE.TextureLoader();
    const coverWrap = this.book.coverWrap;
    if (coverWrap) {
      loader.load(coverWrap.source, (source) => {
        if (this.disposed) return source.dispose();
        const front = cropCoverWrapTexture(
          source,
          coverWrap.front,
          this.renderer,
        );
        const back = cropCoverWrapTexture(
          source,
          coverWrap.back,
          this.renderer,
        );
        const spine =
          this.book.slug === "the-unburied-dreams-of-belonging"
            ? createUnburiedSpineTexture(
                this.book,
                source.image as HTMLImageElement,
                (BOOK_DEPTH - 0.05) / (BOOK_HEIGHT - 0.1),
                this.renderer,
              )
            : cropCoverWrapTexture(source, coverWrap.spine, this.renderer);
        frontMaterial.map = front;
        backMaterial.map = back;
        spineMaterial.map = spine;
        frontMaterial.needsUpdate = true;
        backMaterial.needsUpdate = true;
        spineMaterial.needsUpdate = true;
        this.textures.push(source, front, back, spine);
      });
      return;
    }

    loader.load(this.book.cover, (texture) => {
      if (this.disposed) return texture.dispose();
      fitTextureToCover(texture, BOOK_WIDTH / BOOK_HEIGHT, this.renderer);
      frontMaterial.map = texture;
      frontMaterial.needsUpdate = true;
      this.textures.push(texture);
    });
  }

  private createPages(group: THREE.Group) {
    this.pages.forEach((page, index) => {
      const front =
        page.eyebrow === "End of preview"
          ? createUnlockPageTexture(this.book, this.renderer)
          : page.image
            ? createPdfPageTexture(page, this.renderer, "right")
            : createReadingPageTexture(page, index, this.renderer);
      const reverse = page.backImage
        ? createPdfPageTexture(
            { ...page, image: page.backImage },
            this.renderer,
            "left",
          )
        : createReadingPageTexture(
            { ...page, title: page.title ? `${page.title} — continued` : "" },
            index,
            this.renderer,
          );
      this.textures.push(front, reverse);
      const pivot = new THREE.Group();
      pivot.position.set(
        -BOOK_WIDTH / 2 + 0.03,
        0,
        BOOK_DEPTH / 2 - COVER_THICKNESS - index * 0.012,
      );
      const edge = createPaperMaterial("#ffffff");
      const geometry = new THREE.BoxGeometry(
        PAGE_WIDTH,
        PAGE_HEIGHT,
        PAGE_THICKNESS,
        PAGE_SEGMENTS_X,
        PAGE_SEGMENTS_Y,
        1,
      );
      // Per-vertex shade, used to darken the fold while the page curls.
      geometry.setAttribute(
        "color",
        new THREE.BufferAttribute(
          new Float32Array(geometry.getAttribute("position").count * 3).fill(1),
          3,
        ),
      );
      const basePositions = new Float32Array(
        geometry.getAttribute("position").array,
      );
      const sheet = new THREE.Mesh(geometry, [
        edge,
        edge,
        edge,
        edge,
        new THREE.MeshStandardMaterial({
          map: front,
          roughness: 0.91,
          toneMapped: false,
          color: 0x8a8a8a,
          emissive: 0xffffff,
          emissiveMap: front,
          emissiveIntensity: 0.8,
        }),
        new THREE.MeshStandardMaterial({
          map: reverse,
          roughness: 0.91,
          toneMapped: false,
          color: 0x8a8a8a,
          emissive: 0xffffff,
          emissiveMap: reverse,
          emissiveIntensity: 0.8,
        }),
      ]);

      for (const material of sheet.material.slice(4)) {
        const face = material as THREE.MeshStandardMaterial;
        face.vertexColors = true;
        face.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <emissivemap_fragment>",
            "#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;",
          );
        };
      }

      sheet.position.x = PAGE_WIDTH / 2;
      sheet.castShadow = true;
      sheet.receiveShadow = true;
      pivot.add(sheet);
      group.add(pivot);
      const pageModel: PageModel = {
        pivot,
        mesh: sheet,
        basePositions,
        curlProgress: 0,
        curlDirection: 1,
      };
      this.pageModels.push(pageModel);
      this.applyPageCurl(pageModel, 0, 1);
    });
  }

  private resize = () => {
    if (this.disposed || !this.canvas.parentElement) return;
    const { clientWidth: width, clientHeight: height } =
      this.canvas.parentElement;
    const mobile = width < 650;
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, mobile ? 1.4 : 1.75),
    );
    this.renderer.setSize(Math.max(width, 1), Math.max(height, 1), false);
    this.camera.aspect = Math.max(width, 1) / Math.max(height, 1);
    this.camera.fov = mobile ? 39 : 34;
    this.camera.updateProjectionMatrix();
  };

  private getPointerCoordinates(event: PointerEvent) {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return false;
    this.pointer.set(
      THREE.MathUtils.clamp(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -1,
        1,
      ),
      THREE.MathUtils.clamp(
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
        -1,
        1,
      ),
    );
    return true;
  }

  setMagnifier(on: boolean) {
    this.magnifier = on;
    if (!on) this.hideLens();
    this.canvas.style.cursor = on ? "crosshair" : "default";
  }

  private hideLens() {
    if (this.lens) this.lens.style.display = "none";
  }

  private updateLens(event: PointerEvent) {
    const hit = this.getPageHit(event);
    const page = hit ? this.pages[hit.index] : undefined;
    const image = page
      ? hit?.face === 4
        ? page.image
        : page.backImage
      : undefined;
    const parent = this.canvas.parentElement;
    if (!hit || !hit.uv || !image || !parent) {
      this.hideLens();
      return;
    }
    if (!this.lens) {
      this.lens = document.createElement("div");
      this.lens.className = "product-book-3d__lens";
      parent.appendChild(this.lens);
    }
    let size = this.pageImageSizes.get(image);
    if (!size) {
      const probe = new Image();
      probe.onload = () =>
        this.pageImageSizes.set(image, {
          w: probe.naturalWidth,
          h: probe.naturalHeight,
        });
      probe.src = image;
      size = { w: 2550, h: 3300 };
    }
    const lensSize = this.lens.offsetWidth || 300;
    const cropFracH = Math.min(1, (0.84 * size.w * (2900 / 2048)) / size.h);
    const fracX = 0.08 + 0.84 * hit.uv.x;
    const fracY = (1 - cropFracH) / 2 + (1 - hit.uv.y) * cropFracH;
    const bgW = lensSize / (0.65 * 0.84);
    const bgH = bgW * (size.h / size.w);
    const bounds = parent.getBoundingClientRect();
    this.lens.style.display = "block";
    this.lens.style.left = `${event.clientX - bounds.left}px`;
    this.lens.style.top = `${event.clientY - bounds.top}px`;
    this.lens.style.backgroundImage = `url("${image}")`;
    this.lens.style.backgroundSize = `${bgW}px ${bgH}px`;
    this.lens.style.backgroundPosition = `${lensSize / 2 - fracX * bgW}px ${lensSize / 2 - fracY * bgH}px`;
  }

  private getPageHit(event: PointerEvent): PageHit | null {
    if (!this.getPointerCoordinates(event)) return null;
    this.scene.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(
      this.pageModels.map(({ mesh }) => mesh),
      false,
    );
    const hit = intersections[0];
    if (!hit) return null;
    const index = this.pageModels.findIndex(({ mesh }) => mesh === hit.object);
    if (index < 0) return null;
    const localPoint = this.bookRoot.worldToLocal(hit.point.clone());
    return {
      index,
      localX: localPoint.x,
      uv: hit.uv,
      face: hit.face?.materialIndex,
    };
  }

  private pageDirectionForHit(hit: PageHit): 1 | -1 | null {
    if (
      hit.localX > -BOOK_WIDTH / 2 &&
      hit.index === this.currentPage &&
      this.currentPage < this.pages.length - 1
    ) {
      return 1;
    }
    if (
      hit.localX <= -BOOK_WIDTH / 2 &&
      hit.index === this.currentPage - 1 &&
      this.currentPage > 0
    ) {
      return -1;
    }
    return null;
  }

  private setBookHovered(hovered: boolean) {
    if (this.bookHovered === hovered) return;
    this.bookHovered = hovered;
    this.callbacks.onBookHover(hovered);
  }

  private syncPageDepth() {
    const count = this.pageModels.length;
    this.pageModels.forEach((page, index) => {
      const turned = THREE.MathUtils.clamp(
        -page.pivot.rotation.y / Math.PI,
        0,
        1,
      );
      const rightZ = (count - 1 - index) * 0.002;
      const leftZ = index * 0.002;
      page.pivot.position.z =
        BOOK_DEPTH / 2 -
        COVER_THICKNESS -
        0.011 +
        THREE.MathUtils.lerp(rightZ, leftZ, turned);
    });
  }

  private applyTurnPose() {
    if (!this.turn) return;
    const eased =
      this.turn.progress < 0.5
        ? 4 * this.turn.progress ** 3
        : 1 - (-2 * this.turn.progress + 2) ** 3 / 2;
    const initial = this.turn.direction === 1 ? 0 : -Math.PI;
    const final = this.turn.direction === 1 ? -Math.PI : 0;
    const page = this.pageModels[this.turn.page];
    page.pivot.rotation.y = THREE.MathUtils.lerp(initial, final, eased);
    this.applyPageCurl(
      page,
      Math.sin(Math.PI * this.turn.progress),
      this.turn.direction,
    );
  }

  // Bends the sheet into a rolling curl. `progress` is the amount of bend
  // (0 = flat). The pivot's rotation must already be set for this frame.
  private applyPageCurl(page: PageModel, progress: number, direction: 1 | -1) {
    const position = page.mesh.geometry.getAttribute("position");
    const color = page.mesh.geometry.getAttribute("color");
    const turnAngle = -page.pivot.rotation.y;
    const step = PAGE_WIDTH / PAGE_SEGMENTS_X;

    // Angle of the paper at distance u from the spine, measured from the
    // right-hand page (0) to the left-hand page (PI). The free edge runs ahead
    // of the spine, and clamping stops it passing through either page stack.
    const angleAt = (u: number, vertical: number) =>
      THREE.MathUtils.clamp(
        turnAngle +
          direction *
            progress *
            CURL_STRENGTH *
            (1 - CURL_CORNER_BIAS * vertical) *
            (u * u - 0.3),
        0,
        Math.PI,
      );

    // Walk each row outwards from the spine so the paper never stretches.
    const rows = Array.from({ length: PAGE_SEGMENTS_Y + 1 }, (_, row) => {
      const vertical = (row / PAGE_SEGMENTS_Y) * 2 - 1;
      let x = 0;
      let z = 0;
      return Array.from({ length: PAGE_SEGMENTS_X + 1 }, (_, column) => {
        if (column > 0) {
          const middle = (column - 0.5) / PAGE_SEGMENTS_X;
          const bend = angleAt(middle, vertical) - turnAngle;
          x += Math.cos(bend) * step;
          z += Math.sin(bend) * step;
        }
        const angle = angleAt(column / PAGE_SEGMENTS_X, vertical);
        return { x, z, angle };
      });
    });

    for (let index = 0; index < position.count; index += 1) {
      const offset = index * 3;
      const across = THREE.MathUtils.clamp(
        (page.basePositions[offset] + PAGE_WIDTH / 2) / PAGE_WIDTH,
        0,
        1,
      );
      const vertical = (page.basePositions[offset + 1] / PAGE_HEIGHT) * 2;
      const point =
        rows[Math.round(((vertical + 1) / 2) * PAGE_SEGMENTS_Y)][
          Math.round(across * PAGE_SEGMENTS_X)
        ];
      const bend = point.angle - turnAngle;
      const thickness = page.basePositions[offset + 2];
      const edgeRoll = 0.002 * across ** 5;
      const cornerLift = 0.001 * vertical ** 2 * Math.sin(Math.PI * across);
      // Keeps the turning sheet just clear of the pages underneath it.
      const lift = 0.03 * progress * Math.min(1, across * 6);
      position.setX(
        index,
        point.x - PAGE_WIDTH / 2 - Math.sin(bend) * thickness,
      );
      position.setZ(
        index,
        point.z + Math.cos(bend) * thickness + edgeRoll + cornerLift + lift,
      );
      const shade = 1 - 0.3 * progress * Math.sin(point.angle);
      color.setXYZ(index, shade, shade, shade);
    }
    position.needsUpdate = true;
    color.needsUpdate = true;
    page.mesh.geometry.computeVertexNormals();
    page.mesh.geometry.computeBoundingSphere();
    page.curlProgress = progress;
    page.curlDirection = direction;
  }

  private onPointerDown = (event: PointerEvent) => {
    if (
      event.button !== 0 ||
      this.targetOpen < 0.9 ||
      this.transitioning ||
      this.turn ||
      this.closingPages
    ) {
      return;
    }

    if (this.magnifier) {
      this.updateLens(event);
      return;
    }
    const hit = this.getPageHit(event);
    const direction = hit && this.pageDirectionForHit(hit);
    if (
      hit &&
      !direction &&
      hit.index === this.pages.length - 1 &&
      this.currentPage === hit.index &&
      hit.localX > -BOOK_WIDTH / 2 &&
      hit.uv &&
      hit.uv.x > 0.27 &&
      hit.uv.x < 0.79 &&
      hit.uv.y > 0.21 &&
      hit.uv.y < 0.29
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.amazonPress = event.pointerId;
      return;
    }
    if (!hit || !direction) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    this.pageDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      direction,
    };
    this.turn = {
      page: hit.index,
      direction,
      progress: 0,
      dragging: true,
      settleTo: 0,
    };
    this.controls.enabled = false;
    this.manualInspection = true;
    this.canvas.style.cursor = "grabbing";
    this.callbacks.onPageTurnChange(true);
    this.canvas.setPointerCapture(event.pointerId);
  };

  private onPointerUp = (event: PointerEvent) => {
    if (this.magnifier && event.pointerType === "touch") this.hideLens();

    if (this.amazonPress !== null && this.amazonPress === event.pointerId) {
      this.amazonPress = null;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.open(this.book.amazonUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (
      !this.pageDrag ||
      this.pageDrag.pointerId !== event.pointerId ||
      !this.turn
    )
      return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.turn.dragging = false;
    const moved = Math.abs(event.clientX - this.pageDrag.startX);
    this.turn.settleTo = moved < 8 || this.turn.progress >= 0.38 ? 1 : 0;
    this.pageDrag = null;
    this.manualInspection = false;
    this.canvas.style.cursor = "grab";
  };

  private onPointerCancel = (event: PointerEvent) => {
    if (
      !this.pageDrag ||
      this.pageDrag.pointerId !== event.pointerId ||
      !this.turn
    )
      return;
    this.turn.dragging = false;
    this.turn.settleTo = 0;
    this.pageDrag = null;
    this.manualInspection = false;
    this.canvas.style.cursor = "default";
  };

  private onPointerMove = (event: PointerEvent) => {
    if (
      this.magnifier &&
      this.targetOpen >= 0.9 &&
      !this.transitioning &&
      !this.turn
    ) {
      this.updateLens(event);
      return;
    }

    if (this.pageDrag && this.turn) {
      const bounds = this.canvas.getBoundingClientRect();
      const movement =
        (event.clientX - this.pageDrag.startX) * -this.pageDrag.direction;
      this.turn.progress = THREE.MathUtils.clamp(
        movement / Math.max(bounds.width * 0.28, 1),
        0,
        0.96,
      );
      this.applyTurnPose();
      return;
    }

    if (this.targetOpen >= 0.9 && !this.transitioning) {
      const hit = this.getPageHit(event);
      this.canvas.style.cursor =
        hit && this.pageDirectionForHit(hit) ? "grab" : "default";
    } else {
      const bounds = this.canvas.getBoundingClientRect();
      if (!this.getPointerCoordinates(event)) return;
      this.scene.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hovered =
        this.raycaster.intersectObject(this.cursorGroup, true).length > 0;
      this.setBookHovered(hovered);
      this.canvas.style.cursor = hovered ? "pointer" : "default";
      if (this.manualInspection) return;
      this.cursorX = THREE.MathUtils.clamp(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -1,
        1,
      );
      this.cursorY = THREE.MathUtils.clamp(
        ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
        -1,
        1,
      );
      return;
    }

    if (this.manualInspection) return;
    const bounds = this.canvas.getBoundingClientRect();
    this.cursorX = THREE.MathUtils.clamp(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -1,
      1,
    );
    this.cursorY = THREE.MathUtils.clamp(
      ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
      -1,
      1,
    );
  };

  private onPointerLeave = (event: PointerEvent) => {
    this.hideLens();
    this.cursorX = 0;
    this.cursorY = 0;
    const nextTarget = event.relatedTarget;
    if (
      nextTarget instanceof Element &&
      nextTarget.closest(".product-book-3d__open")
    ) {
      return;
    }
    this.setBookHovered(false);
    if (!this.pageDrag) this.canvas.style.cursor = "default";
  };

  private updateTurn(delta: number) {
    if (!this.turn || this.closingPages || this.turn.dragging) return;
    const speed = this.reducedMotion.matches ? 20 : 1.25;
    this.turn.progress = THREE.MathUtils.clamp(
      this.turn.progress + delta * speed * (this.turn.settleTo === 1 ? 1 : -1),
      0,
      1,
    );
    this.applyTurnPose();
    if (this.turn.settleTo === 1 && this.turn.progress === 1) {
      this.currentPage += this.turn.direction;
      this.callbacks.onPageChange(this.currentPage);
      this.turn = null;
      this.callbacks.onPageTurnChange(false);
      this.controls.enabled = this.targetOpen > 0.9;
    } else if (this.turn.settleTo === 0 && this.turn.progress === 0) {
      this.turn = null;
      this.callbacks.onPageTurnChange(false);
      this.controls.enabled = this.targetOpen > 0.9;
    }
  }

  private updateClosingPages(delta: number) {
    if (!this.closingPages) return;
    this.closeProgress = Math.min(
      1,
      this.closeProgress + delta / (this.reducedMotion.matches ? 0.06 : 0.46),
    );
    const eased =
      this.closeProgress * this.closeProgress * (3 - 2 * this.closeProgress);
    this.pageModels.forEach((page, index) => {
      page.pivot.rotation.y = this.closeStartRotations[index] * (1 - eased);
      this.applyPageCurl(
        page,
        this.closeStartCurlProgress[index] * (1 - eased),
        this.closeStartCurlDirections[index],
      );
    });
    if (this.closeProgress === 1) {
      this.pageModels.forEach((page) => {
        page.pivot.rotation.y = 0;
        this.applyPageCurl(page, 0, page.curlDirection);
      });
      this.currentPage = 0;
      this.callbacks.onPageChange(0);
      this.closingPages = false;
      this.closeStartRotations = [];
      this.closeStartCurlProgress = [];
      this.closeStartCurlDirections = [];
    }
  }

  private animate = (time: number) => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.animate);
    const delta = Math.min(Math.max((time - this.lastTime) / 1000, 0), 0.05);
    this.lastTime = time;
    this.entryProgress = Math.min(
      1,
      this.entryProgress + delta / ENTRY_DURATION,
    );
    const entryEase = 1 - (1 - this.entryProgress) ** 3;
    this.openProgress = damp(
      this.openProgress,
      this.targetOpen,
      this.reducedMotion.matches ? 60 : 5.2,
      delta,
    );
    const open = this.openProgress;
    if (this.spineBoard) this.spineBoard.visible = open < 0.3;
    const hoverTarget = this.targetOpen === 0 && this.bookHovered ? 1 : 0;
    this.hoverCoverProgress = damp(
      this.hoverCoverProgress,
      hoverTarget,
      this.reducedMotion.matches ? 60 : 7,
      delta,
    );
    this.frontCoverPivot.rotation.y =
      -open * Math.PI - this.hoverCoverProgress * HOVER_COVER_ANGLE;
    const floatAmount = this.reducedMotion.matches
      ? 0
      : Math.sin(time * 0.00065) * 0.07;
    this.bookRoot.position.y = ENTRY_START_Y * (1 - entryEase) + floatAmount;
    if (!this.manualInspection) {
      const motionScale = this.reducedMotion.matches ? 0 : 1;
      this.cursorRotationY = damp(
        this.cursorRotationY,
        this.cursorX * 0.16 * motionScale,
        5.5,
        delta,
      );
      this.cursorRotationX = damp(
        this.cursorRotationX,
        -this.cursorY * 0.075 * motionScale,
        5.5,
        delta,
      );
    }
    this.cursorGroup.rotation.set(
      this.cursorRotationX,
      this.cursorRotationY,
      0,
    );
    if (!this.manualInspection) {
      const idleYaw = this.reducedMotion.matches
        ? 0
        : Math.sin(time * 0.0003) * 0.065;
      this.bookRoot.rotation.y =
        THREE.MathUtils.lerp(0.4, 0.03, open) + idleYaw;
      this.bookRoot.rotation.z = THREE.MathUtils.lerp(Math.PI / 24, 0, open);
    }
    if (this.transitioning) {
      this.camera.position.lerpVectors(
        this.closedCameraPosition,
        this.openCameraPosition,
        open,
      );
      this.controls.target.lerpVectors(
        this.targetCamera,
        this.openCameraTarget,
        open,
      );
    }

    this.controls.enableRotate = this.targetOpen < 0.5;
    this.controls.update();
    this.updateClosingPages(delta);
    this.syncPageDepth();
    this.updateTurn(delta);
    if (
      this.transitioning &&
      Math.abs(this.openProgress - this.targetOpen) < 0.001 &&
      !this.closingPages
    ) {
      this.openProgress = this.targetOpen;
      this.camera.position.lerpVectors(
        this.closedCameraPosition,
        this.openCameraPosition,
        this.targetOpen,
      );
      this.controls.target.lerpVectors(
        this.targetCamera,
        this.openCameraTarget,
        this.targetOpen,
      );
      this.transitioning = false;
      this.controls.enabled = true;
      this.controls.update();
      this.callbacks.onTransitionChange(false);
    }
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown, true);
    this.canvas.removeEventListener("pointerup", this.onPointerUp, true);
    this.canvas.removeEventListener(
      "pointercancel",
      this.onPointerCancel,
      true,
    );
    this.controls.dispose();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      geometries.add(object.geometry);
      (Array.isArray(object.material)
        ? object.material
        : [object.material]
      ).forEach((material) => materials.add(material));
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.textures.forEach((texture) => texture.dispose());
    this.renderer.dispose();
    this.lens?.remove();
    this.canvas.remove();
  }
}
