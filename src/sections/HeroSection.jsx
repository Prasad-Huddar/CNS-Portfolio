import { Component, Suspense, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { ArrowRight, Users, Shield, BookOpen, ChevronDown, Github, ExternalLink } from 'lucide-react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';
import { PROJECT_INFO } from '../data/project';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function CryptoLattice({ isDark }) {
  const groupRef = useRef();
  const pointsRef = useRef();

  const particlePositions = useMemo(() => {
    const count = 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3.2 + (i % 7) * 0.45;
      const theta = i * 0.618 * Math.PI * 2;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.08;
      groupRef.current.rotation.x = Math.sin(t * 0.15) * 0.12;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y = -t * 0.05;
    }
  });

  return (
    <>
      <group ref={groupRef} position={[2.2, 0.1, -1.5]}>
        <mesh>
          <icosahedronGeometry args={[2.1, 1]} />
          <meshBasicMaterial
            color={isDark ? '#06B6D4' : '#0284C7'}
            wireframe
            transparent
            opacity={isDark ? 0.14 : 0.12}
          />
        </mesh>
        <mesh rotation={[0.4, 0.6, 0]}>
          <octahedronGeometry args={[1.45, 0]} />
          <meshBasicMaterial
            color={isDark ? '#3B82F6' : '#2563EB'}
            wireframe
            transparent
            opacity={isDark ? 0.18 : 0.14}
          />
        </mesh>
      </group>

      <points ref={pointsRef} position={[1.4, 0, -2]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.045}
          color={isDark ? '#38BDF8' : '#0284C7'}
          transparent
          opacity={isDark ? 0.55 : 0.35}
          sizeAttenuation
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </points>
    </>
  );
}

export default function HeroSection() {
  const { isDark } = useTheme();

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden theme-page">
      <div className="absolute inset-0 cyber-grid-bg opacity-80 pointer-events-none" />

      <div className="absolute inset-0 pointer-events-none opacity-85">
        <WebGLErrorBoundary fallback={null}>
          <Canvas camera={{ position: [0, 0, 6.2], fov: 48 }} dpr={[1, 1.5]}>
            <Suspense fallback={null}>
              <CryptoLattice isDark={isDark} />
            </Suspense>
          </Canvas>
        </WebGLErrorBoundary>
      </div>

      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <motion.path
          d="M 80 540 Q 380 410 660 470 T 1120 260"
          fill="none"
          stroke={isDark ? '#06B6D4' : '#0284C7'}
          strokeWidth="1.4"
          strokeDasharray="8 8"
          initial={{ pathLength: 0, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 0.6 }}
          transition={{ duration: 2.4, ease: 'easeOut' }}
        />
        <motion.path
          d="M 140 180 Q 490 290 830 160 T 1140 440"
          fill="none"
          stroke={isDark ? '#3B82F6' : '#2563EB'}
          strokeWidth="1.2"
          strokeDasharray="6 10"
          initial={{ pathLength: 0, opacity: 0.15 }}
          animate={{ pathLength: 1, opacity: 0.5 }}
          transition={{ duration: 2.8, delay: 0.2, ease: 'easeOut' }}
        />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Content — Portfolio Framing */}
          <div className="lg:col-span-8 space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display theme-text tracking-tight leading-[1.12]"
            >
              CNS COURSE PROJECT{' '}
              <span className="theme-accent">PORTFOLIO</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-lg sm:text-xl font-heading font-medium theme-text-sec max-w-2xl leading-snug"
            >
              Project Showcase: Secure E-Commerce Transaction System Using Hybrid Cryptography and TLS.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="text-sm sm:text-base theme-text-muted max-w-2xl leading-relaxed"
            >
              Explore our complete academic CNS portfolio—covering system architecture, cryptographic mechanisms, transaction workflow, attack simulations, testing documentation, live screenshots, and our development team.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link
                to="/project"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl theme-btn-primary font-semibold text-sm shadow-sm"
              >
                Explore Project
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={PROJECT_INFO.github.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl theme-badge-accent ring-2 ring-sky-400/35 hover:ring-sky-400/70 font-semibold text-sm shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <Github className="w-4 h-4 shrink-0" />
                <span>View on GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
              <Link
                to="/team"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass-card glass-card-hover theme-text font-semibold text-sm"
              >
                <Users className="w-4 h-4 theme-accent" />
                Meet Our Team
              </Link>
            </motion.div>
          </div>

          {/* Right Portfolio Summary Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-4 hidden sm:block"
          >
            <div className="relative glass-card rounded-3xl p-7">
              <div className="flex items-center justify-between mb-6">
                <span className="text-[11px] font-mono theme-accent uppercase tracking-wider">
                  Academic Portfolio
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono theme-success">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  2026–2027
                </span>
              </div>

              <div className="relative flex items-center justify-center py-6">
                <div className="w-36 h-36 rounded-full border theme-border flex items-center justify-center animate-pulse-slow">
                  <div className="w-28 h-28 rounded-full theme-badge-accent flex items-center justify-center">
                    <div className="relative flex items-center justify-center">
                      <Shield className="w-14 h-14 theme-accent stroke-[1.4]" />
                      <BookOpen className="w-5 h-5 theme-text absolute mt-0.5" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 mt-4">
                {[
                  { label: 'Course', value: 'Cryptography & Network Security' },
                  { label: 'Department', value: 'Computer Science & Engineering' },
                  { label: 'University', value: 'KLE Tech University, Hubballi' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg theme-subtle border theme-border text-xs"
                  >
                    <span className="theme-text-muted font-mono shrink-0">{row.label}</span>
                    <span className="theme-text font-mono text-right truncate">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-12 lg:mt-16 flex justify-center"
        >
          <a
            href="#project-highlights"
            className="inline-flex flex-col items-center gap-1.5 text-xs font-mono theme-text-muted hover:theme-accent"
          >
            <span>Scroll to explore</span>
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="w-4 h-4 theme-accent" />
            </motion.span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
