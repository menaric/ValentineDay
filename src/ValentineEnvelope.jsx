import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';
import ValentineCard3D from './ValentineCard.jsx';

// ─── Envelope dimensions ───────────────────────────────────────────────────
const W = 3.2; // width
const H = 2.0; // height
const D = 0.05; // depth (thin box)

// ─── Colors ────────────────────────────────────────────────────────────────
const COL_FRONT = new THREE.Color('#e8274a');
const COL_DARK = new THREE.Color('#b0102e');
const COL_FLAP = new THREE.Color('#c8103a');
const COL_INNER = new THREE.Color('#ffd6e0');
const COL_SEAL = new THREE.Color('#ff6b9d');

// ─── Helper: flat triangle mesh ────────────────────────────────────────────
function TriangleMesh({
  vertices,
  color,
  receiveShadow = false,
  castShadow = false,
}) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array(vertices);
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    return geo;
  }, [vertices]);

  return (
    <mesh
      geometry={geometry}
      receiveShadow={receiveShadow}
      castShadow={castShadow}
    >
      <meshStandardMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.55}
        metalness={0.05}
      />
    </mesh>
  );
}

// ─── Envelope body (back face + 3 fixed flaps) ─────────────────────────────
function EnvelopeBody() {
  const hw = W / 2;
  const hh = H / 2;
  const z = D / 2;

  return (
    <group>
      {/* Back rectangle */}
      <mesh receiveShadow castShadow position={[0, 0, -z - 0.001]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          color={COL_DARK}
          roughness={0.6}
          metalness={0.0}
        />
      </mesh>

      {/* Front face */}
      <mesh receiveShadow position={[0, 0, z + 0.001]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          color={COL_FRONT}
          roughness={0.5}
          metalness={0.05}
        />
      </mesh>

      {/* Thin edge box */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial color={COL_DARK} roughness={0.65} />
      </mesh>

      {/* Bottom triangle flap */}
      <TriangleMesh
        vertices={[-hw, -hh, z + 0.002, hw, -hh, z + 0.002, 0, 0, z + 0.002]}
        color={COL_DARK}
      />

      {/* Left triangle flap */}
      <TriangleMesh
        vertices={[-hw, -hh, z + 0.003, -hw, hh, z + 0.003, 0, 0, z + 0.003]}
        color={COL_FLAP}
      />

      {/* Right triangle flap */}
      <TriangleMesh
        vertices={[hw, -hh, z + 0.003, hw, hh, z + 0.003, 0, 0, z + 0.003]}
        color={COL_FLAP}
      />

      {/* Inner paper */}
      <mesh position={[0, 0, z + 0.004]}>
        <planeGeometry args={[W - 0.1, H - 0.1]} />
        <meshStandardMaterial color={COL_INNER} roughness={0.9} />
      </mesh>
    </group>
  );
}

// ─── Animated lid flap ─────────────────────────────────────────────────────
function EnvelopeLid({ open }) {
  const hw = W / 2;
  const hh = H / 2;
  const z = D / 2 + 0.005;

  const { rotation } = useSpring({
    rotation: open ? -Math.PI * 1.05 : 0,
    config: { mass: 1.2, tension: 120, friction: 22 },
  });

  const vertices = useMemo(
    () => new Float32Array([-hw, 0, z, hw, 0, z, 0, -hh * 1.18, z]),
    []
  );

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    g.computeVertexNormals();
    return g;
  }, [vertices]);

  return (
    <animated.group position-y={hh} rotation-x={rotation}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial
          color={COL_FLAP}
          side={THREE.DoubleSide}
          roughness={0.5}
          metalness={0.05}
        />
      </mesh>
    </animated.group>
  );
}

// ─── Card rising from envelope ─────────────────────────────────────────────
function RisingCard({ open }) {
  const { posY, opacity } = useSpring({
    posY: open ? 0.6 : -0.5,
    opacity: open ? 1 : 0,
    delay: open ? 400 : 0,
    config: { mass: 1, tension: 100, friction: 20 },
  });

  return (
    <animated.group position-y={posY}>
      <animated.mesh castShadow>
        <boxGeometry args={[W * 0.78, H * 0.82, 0.03]} />
        <animated.meshStandardMaterial
          color="#fff9fb"
          roughness={0.85}
          transparent
          opacity={opacity}
        />
      </animated.mesh>
      <animated.mesh position={[0, 0.35, 0.02]}>
        <planeGeometry args={[W * 0.6, 0.08]} />
        <animated.meshStandardMaterial
          color="#ffb3cc"
          transparent
          opacity={opacity}
        />
      </animated.mesh>
      <animated.mesh position={[0, 0.18, 0.02]}>
        <planeGeometry args={[W * 0.45, 0.06]} />
        <animated.meshStandardMaterial
          color="#ffd6e8"
          transparent
          opacity={opacity}
        />
      </animated.mesh>
      <animated.mesh position={[0, 0.04, 0.02]}>
        <planeGeometry args={[W * 0.35, 0.06]} />
        <animated.meshStandardMaterial
          color="#ffd6e8"
          transparent
          opacity={opacity}
        />
      </animated.mesh>
    </animated.group>
  );
}

// ─── Full envelope scene ────────────────────────────────────────────────────
function Envelope({ open, hovered }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    if (!open) {
      groupRef.current.rotation.y =
        Math.sin(t * 0.5) * 0.12 + (hovered ? 0.18 : 0);
      groupRef.current.rotation.x =
        Math.sin(t * 0.3) * 0.06 + (hovered ? -0.08 : 0);
      groupRef.current.position.y = Math.sin(t * 0.7) * 0.06;
    } else {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        0.1,
        0.03
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -0.1,
        0.03
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        0,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef}>
      <EnvelopeBody />
      <EnvelopeLid open={open} />
      <RisingCard open={open} />
    </group>
  );
}

// ─── Main export ───────────────────────────────────────────────────────────
export default function ValentineEnvelope3D() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [showCard, setShowCard] = useState(false); // ← new

  const handleClick = () => {
    if (!open) {
      setOpen(true);
      // Wait for lid + rising card animation to finish, then show card
      setTimeout(() => setShowCard(true), 1400); // ← new
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        background:
          'radial-gradient(ellipse at 60% 40%, #ffe8f0 0%, #fcd5e8 50%, #f9c6e0 100%)',
        cursor: open ? 'default' : hovered ? 'pointer' : 'default',
        position: 'relative',
      }}
    >
      {/* Hint text */}
      {!open && (
        <div
          style={{
            position: 'absolute',
            bottom: '18%',
            left: '50%',
            transform: 'translateX(-50%)',
            fontFamily: "'Georgia', serif",
            fontSize: '14px',
            color: '#c0507a',
            fontStyle: 'italic',
            fontWeight: 'bold',
            pointerEvents: 'none',
            zIndex: 10,
            animation: 'hintBob 1.8s ease-in-out infinite',
            letterSpacing: '0.5px',
          }}
        >
          💌 Click to open
        </div>
      )}

      {/* ── Card overlay — appears after envelope opens ── */}
      {showCard && (
        <div
          onClick={() => setShowCard(false)}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255, 200, 220, 0.55)',
            backdropFilter: 'blur(8px)',
            zIndex: 20,
            animation: 'fadeIn 0.5s ease forwards',
          }}
        >
          {/* Prevent clicks on the card from closing the overlay */}
          <div onClick={(e) => e.stopPropagation()}>
            <ValentineCard3D />
          </div>
        </div>
      )}

      <style>{`
        @keyframes hintBob {
          0%,100% { opacity: 0.7; transform: translateX(-50%) translateY(0); }
          50%      { opacity: 1;   transform: translateX(-50%) translateY(-4px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.92); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <Canvas
        shadows
        camera={{ position: [0, 0, 6], fov: 42 }}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.4}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight
          position={[-3, -2, 3]}
          intensity={0.4}
          color="#ffb3cc"
        />
        <pointLight position={[0, 3, 4]} intensity={0.6} color="#ff8fb0" />
        <Envelope open={open} hovered={hovered} />
      </Canvas>
    </div>
  );
}
