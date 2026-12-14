import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { cropCoverWrapTexture } from "@/components/books/cover-textures";
import type { Book, ReadingPage } from "@/data/books";

type PageModel = {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
};

type ProductBookCallbacks = {
  onPageChange: (page: number) => void;
  onTransitionChange: (transitioning: boolean) => void;
  onPageTurnChange: (turning: boolean) => void;
};

const BOOK_WIDTH = 3.18;
const BOOK_HEIGHT = 4.46;
const BOOK_DEPTH = 0.72;
const COVER_THICKNESS = 0.09;
const PAGE_WIDTH = BOOK_WIDTH - 0.28;
const PAGE_HEIGHT = BOOK_HEIGHT - 0.24;

function damp(current: number, target: number, speed: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-speed * delta));
}

function createTexture(canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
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

function createPaperMaterial(color = "#f4ecdc") {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0 });
}

function fitTextureToCover(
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
  private readonly resizeObserver: ResizeObserver;
  private readonly bookRoot = new THREE.Group();
  private readonly cursorGroup = new THREE.Group();
  private readonly frontCoverPivot = new THREE.Group();
  private readonly pageModels: PageModel[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly callbacks: ProductBookCallbacks;
  private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  private readonly targetCamera = new THREE.Vector3();
  private readonly openCameraPosition = new THREE.Vector3(0.1, 0.1, 10.5);
  private readonly closedCameraPosition = new THREE.Vector3(0.1, 0.08, 8.1);
  private readonly book: Book;
  private readonly pages: ReadingPage[];
  private frame = 0;
  private lastTime = performance.now();
  private targetOpen = 0;
  private openProgress = 0;
  private currentPage = 0;
  private turn: { page: number; direction: 1 | -1; progress: number } | null = null;
  private closingPages = false;
  private closeProgress = 0;
  private closeStartRotations: number[] = [];
  private transitioning = false;
  private cursorX = 0;
  private cursorY = 0;
  private cursorRotationX = 0;
  private cursorRotationY = 0;
  private manualInspection = false;
  private disposed = false;

  constructor(container: HTMLElement, book: Book, callbacks: ProductBookCallbacks) {
    this.book = book;
    this.pages = book.readingPages?.length ? book.readingPages : book.synopsis.map((body, index) => ({
      eyebrow: `Chapter ${index + 1}`,
      title: index === 0 ? book.title : "A continuing story",
      body: [body],
    }));
    this.callbacks = callbacks;
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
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
    this.controls.addEventListener("start", () => { this.manualInspection = true; });
    this.controls.addEventListener("end", () => {
      this.manualInspection = false;
      this.cursorX = 0;
      this.cursorY = 0;
    });

    this.createEnvironment();
    this.createBook();
    this.camera.position.copy(this.closedCameraPosition);
    this.targetCamera.set(0, 0, 0);
    this.camera.lookAt(this.targetCamera);
    this.controls.target.copy(this.targetCamera);
    this.controls.update();
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(container);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerleave", this.onPointerLeave);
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
      if (turnWasActive) this.callbacks.onPageTurnChange(false);
      this.closingPages = this.currentPage > 0 || turnWasActive ||
        this.pageModels.some(({ pivot }) => Math.abs(pivot.rotation.y) > 0.001);
      this.closeProgress = 0;
      this.closeStartRotations = this.pageModels.map(({ pivot }) => pivot.rotation.y);
    }
  }

  nextPage() {
    if (this.targetOpen < 0.9 || this.turn || this.currentPage >= this.pages.length - 1) return;
    this.turn = { page: this.currentPage, direction: 1, progress: 0 };
    this.callbacks.onPageTurnChange(true);
  }

  previousPage() {
    if (this.targetOpen < 0.9 || this.turn || this.currentPage <= 0) return;
    this.turn = { page: this.currentPage - 1, direction: -1, progress: 0 };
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
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xc6d9ee, 1.25);
    rim.position.set(5, 3, -4);
    this.scene.add(rim);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 18),
      new THREE.ShadowMaterial({ color: 0x2d2118, opacity: 0.18 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -BOOK_HEIGHT / 2 - 0.48;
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
      roughness: 0.72,
      clearcoat: 0.07,
      clearcoatRoughness: 0.72,
      sheen: 0.12,
    });
    const coverGeometry = new RoundedBoxGeometry(BOOK_WIDTH, BOOK_HEIGHT, COVER_THICKNESS, 5, 0.04);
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
      clearcoat: 0.03,
    });
    const backArtwork = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_WIDTH - 0.12, BOOK_HEIGHT - 0.12),
      backArtworkMaterial,
    );
    backArtwork.position.z = -BOOK_DEPTH / 2 - COVER_THICKNESS / 2 - 0.003;
    backArtwork.rotation.y = Math.PI;
    group.add(backArtwork);

    const spine = new THREE.Mesh(
      new RoundedBoxGeometry(0.15, BOOK_HEIGHT - 0.02, BOOK_DEPTH + 0.04, 5, 0.035),
      new THREE.MeshPhysicalMaterial({ color: this.book.spineColor, roughness: 0.74, clearcoat: 0.05 }),
    );
    spine.position.x = -BOOK_WIDTH / 2 + 0.055;
    spine.castShadow = true;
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
      new RoundedBoxGeometry(BOOK_WIDTH - 0.18, BOOK_HEIGHT - 0.16, BOOK_DEPTH - COVER_THICKNESS * 2, 5, 0.025),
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

    const frontMaterial = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.7, clearcoat: 0.055, clearcoatRoughness: 0.72 });
    const artwork = new THREE.Mesh(
      new THREE.PlaneGeometry(BOOK_WIDTH - 0.12, BOOK_HEIGHT - 0.12),
      frontMaterial,
    );
    artwork.position.set(BOOK_WIDTH / 2, 0, BOOK_DEPTH / 2 + COVER_THICKNESS / 2 + 0.004);
    artwork.castShadow = true;
    this.frontCoverPivot.add(artwork);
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
        const spine = cropCoverWrapTexture(
          source,
          coverWrap.spine,
          this.renderer,
        );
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
      const front = createReadingPageTexture(page, index, this.renderer);
      const reverse = createReadingPageTexture(
        { ...page, title: page.title ? `${page.title} — continued` : "" },
        index,
        this.renderer,
      );
      this.textures.push(front, reverse);
      const pivot = new THREE.Group();
      pivot.position.set(-BOOK_WIDTH / 2 + 0.14, 0, BOOK_DEPTH / 2 - COVER_THICKNESS - index * 0.012);
      const edge = createPaperMaterial("#e7dac4");
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(PAGE_WIDTH, PAGE_HEIGHT, 0.014),
        [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: front, roughness: 0.91 }), new THREE.MeshStandardMaterial({ map: reverse, roughness: 0.91 })],
      );
      sheet.position.x = PAGE_WIDTH / 2;
      sheet.castShadow = true;
      sheet.receiveShadow = true;
      pivot.add(sheet);
      group.add(pivot);
      this.pageModels.push({ pivot, mesh: sheet });
    });
  }

  private resize = () => {
    if (this.disposed || !this.canvas.parentElement) return;
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement;
    const mobile = width < 650;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.4 : 1.75));
    this.renderer.setSize(Math.max(width, 1), Math.max(height, 1), false);
    this.camera.aspect = Math.max(width, 1) / Math.max(height, 1);
    this.camera.fov = mobile ? 39 : 34;
    this.camera.updateProjectionMatrix();
  };

  private onPointerMove = (event: PointerEvent) => {
    if (this.manualInspection) return;
    const bounds = this.canvas.getBoundingClientRect();
    this.cursorX = THREE.MathUtils.clamp((event.clientX - bounds.left) / bounds.width * 2 - 1, -1, 1);
    this.cursorY = THREE.MathUtils.clamp((event.clientY - bounds.top) / bounds.height * 2 - 1, -1, 1);
  };

  private onPointerLeave = () => {
    this.cursorX = 0;
    this.cursorY = 0;
  };

  private updateTurn(delta: number) {
    if (!this.turn || this.closingPages) return;
    this.turn.progress = Math.min(1, this.turn.progress + delta / (this.reducedMotion.matches ? 0.06 : 0.62));
    const eased = this.turn.progress < 0.5
      ? 4 * this.turn.progress ** 3
      : 1 - (-2 * this.turn.progress + 2) ** 3 / 2;
    const page = this.pageModels[this.turn.page];
    const initial = this.turn.direction === 1 ? 0 : -Math.PI;
    const final = this.turn.direction === 1 ? -Math.PI : 0;
    page.pivot.rotation.y = THREE.MathUtils.lerp(initial, final, eased);
    if (this.turn.progress === 1) {
      this.currentPage += this.turn.direction;
      this.callbacks.onPageChange(this.currentPage);
      this.turn = null;
      this.callbacks.onPageTurnChange(false);
    }
  }

  private updateClosingPages(delta: number) {
    if (!this.closingPages) return;
    this.closeProgress = Math.min(
      1,
      this.closeProgress + delta / (this.reducedMotion.matches ? 0.06 : 0.46),
    );
    const eased = this.closeProgress * this.closeProgress * (3 - 2 * this.closeProgress);
    this.pageModels.forEach(({ pivot }, index) => {
      pivot.rotation.y = this.closeStartRotations[index] * (1 - eased);
    });
    if (this.closeProgress === 1) {
      this.pageModels.forEach(({ pivot }) => { pivot.rotation.y = 0; });
      this.currentPage = 0;
      this.callbacks.onPageChange(0);
      this.closingPages = false;
      this.closeStartRotations = [];
    }
  }

  private animate = (time: number) => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.animate);
    const delta = Math.min(Math.max((time - this.lastTime) / 1000, 0), 0.05);
    this.lastTime = time;
    this.openProgress = damp(this.openProgress, this.targetOpen, this.reducedMotion.matches ? 60 : 5.2, delta);
    const open = this.openProgress;
    this.frontCoverPivot.rotation.y = -open * Math.PI * 0.78;
    const floatAmount = this.reducedMotion.matches ? 0 : Math.sin(time * 0.00065) * 0.035;
    this.bookRoot.position.y = floatAmount;
    if (!this.manualInspection) {
      const motionScale = this.reducedMotion.matches ? 0 : 1;
      this.cursorRotationY = damp(this.cursorRotationY, this.cursorX * 0.16 * motionScale, 5.5, delta);
      this.cursorRotationX = damp(this.cursorRotationX, -this.cursorY * 0.075 * motionScale, 5.5, delta);
    }
    this.cursorGroup.rotation.set(this.cursorRotationX, this.cursorRotationY, 0);
    if (!this.manualInspection) {
      const idleYaw = this.reducedMotion.matches
        ? 0
        : Math.sin(time * 0.0003) * 0.065;
      this.bookRoot.rotation.y = 0.2 + idleYaw;
    }
    if (this.transitioning) {
      this.camera.position.lerpVectors(this.closedCameraPosition, this.openCameraPosition, open);
    }
    this.controls.update();
    this.updateClosingPages(delta);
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
    this.controls.dispose();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      geometries.add(object.geometry);
      (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => materials.add(material));
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.textures.forEach((texture) => texture.dispose());
    this.renderer.dispose();
    this.canvas.remove();
  }
}
