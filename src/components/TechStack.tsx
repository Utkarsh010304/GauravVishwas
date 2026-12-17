import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import { site, type Tool } from "../data/site";

const SPHERE_COUNT = 30;
const SCALES = [0.7, 1, 0.8, 1, 1];

/**
 * Draws one tool label onto a canvas and wraps it in a texture.
 *
 * UV reasoning: SphereGeometry maps u (0..1) once around the full equator and
 * v (0..1) pole to pole, so a square canvas is stretched 2x horizontally on
 * the surface. The +Z "front" of an unrotated sphere sits at u = 0.25. So the
 * label is drawn at x = 25% and again at x = 75% (the opposite side, so a
 * label is visible whichever way the sphere has tumbled), squeezed 0.5x
 * horizontally to cancel the stretch, and kept near v = 0.5 to avoid the
 * pinched poles.
 */
function createToolTexture(tool: Tool, size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(
    size * 0.25,
    size * 0.4,
    size * 0.05,
    size * 0.25,
    size * 0.5,
    size * 0.75,
  );
  grad.addColorStop(0, tool.color);
  grad.addColorStop(1, "#000000");
  ctx.fillStyle = tool.color;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const cx of [size * 0.25, size * 0.75]) {
    ctx.save();
    ctx.translate(cx, size / 2);
    ctx.scale(0.5, 1);
    ctx.font = `700 ${size * 0.34}px Geist, "Segoe UI", sans-serif`;
    ctx.fillText(tool.short, 0, -size * 0.04);
    ctx.font = `500 ${size * 0.075}px Geist, "Segoe UI", sans-serif`;
    ctx.globalAlpha = 0.85;
    ctx.fillText(tool.name, 0, size * 0.2);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.generateMipmaps = true;
  return texture;
}

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  r?: typeof THREE.MathUtils.randFloatSpread;
  material: THREE.MeshPhysicalMaterial;
  geometry: THREE.SphereGeometry;
  isActive: boolean;
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  r = THREE.MathUtils.randFloatSpread,
  material,
  geometry,
  isActive,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);

  useFrame((_state, delta) => {
    if (!isActive) return;
    delta = Math.min(0.1, delta);
    if (!api.current) return;
    // Component-wise scale in place (same result as .multiply(new Vector3(..)))
    // so this per-sphere, per-frame path allocates nothing.
    const impulse = vec.copy(api.current.translation()).normalize();
    impulse.x *= -50 * delta * scale;
    impulse.y *= -150 * delta * scale;
    impulse.z *= -50 * delta * scale;

    api.current.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={[r(20), r(20) - 25, r(20) - 10]}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={geometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);
  // Reused every frame instead of allocating a new Vector3 each time.
  const goal = useRef(new THREE.Vector3());

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    const targetVec = vec.lerp(
      goal.current.set(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0,
      ),
      0.2,
    );
    ref.current?.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const [isActive, setIsActive] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Run physics + rendering only while the section is on (or about to be on)
  // screen. The old scroll handler compared scrollY with a viewport-relative
  // rect, re-ran on every scroll event and attached click listeners that were
  // never removed.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { rootMargin: "100% 0px 100% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // Built lazily on mount (this chunk is lazy-loaded) rather than at module load.
  const { materials, geometry, spheres } = useMemo(() => {
    const tools = site.tools;
    const textures = tools.map((tool) => createToolTexture(tool));
    const materials = textures.map(
      (texture) =>
        new THREE.MeshPhysicalMaterial({
          map: texture,
          emissive: "#ffffff",
          emissiveMap: texture,
          emissiveIntensity: 0.3,
          metalness: 0.5,
          roughness: 1,
          clearcoat: 0.1,
        }),
    );
    // index % tools.length, then Fisher-Yates shuffled once: every tool shows
    // up and the layout is stable across re-renders.
    const order = Array.from(
      { length: SPHERE_COUNT },
      (_, i) => i % tools.length,
    );
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const spheres = order.map((materialIndex) => ({
      scale: SCALES[Math.floor(Math.random() * SCALES.length)],
      materialIndex,
    }));
    return {
      materials,
      geometry: new THREE.SphereGeometry(1, 28, 28),
      spheres,
    };
  }, []);

  useEffect(
    () => () => {
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      geometry.dispose();
    },
    [materials, geometry],
  );

  return (
    <div className="techstack" ref={rootRef}>
      <h2> My Toolkit</h2>

      <Canvas
        shadows
        dpr={[1, 1.5]}
        frameloop={isActive ? "always" : "never"}
        gl={{ alpha: true, stencil: false, depth: false, antialias: false }}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
        className="tech-canvas"
      >
        <ambientLight intensity={1} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[0, 5, -4]} intensity={2} />
        <Physics gravity={[0, 0, 0]}>
          <Pointer isActive={isActive} />
          {spheres.map(({ materialIndex, ...props }, i) => (
            <SphereGeo
              key={i}
              {...props}
              material={materials[materialIndex]}
              geometry={geometry}
              isActive={isActive}
            />
          ))}
        </Physics>
        <Environment
          files="/models/char_enviorment.hdr"
          environmentIntensity={0.5}
          environmentRotation={[0, 4, 2]}
        />
        <EffectComposer enableNormalPass={false}>
          <N8AO color="#0f002c" aoRadius={2} intensity={1.15} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default TechStack;
