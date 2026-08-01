import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Background3DProps {
  speed?: number;
  density?: number;
  themeColor?: 'emerald' | 'cyan' | 'violet';
  isLightMode?: boolean;
}

const CODE_SNIPPETS = [
  'def two_sum(nums, target):',
  '  seen = {}',
  '  for i, num in enumerate(nums):',
  '    diff = target - num',
  '    if diff in seen:',
  '      return [seen[diff], i]',
  '    seen[num] = i',
  '  return []',
  'const solution = await ai.analyzeCode(input);',
  'function debugAndFix(code, language) {',
  '  if (!code) return { status: 400 };',
  '  const AST = parseSyntaxTree(code);',
  '  const bugs = AST.detectInvariants();',
  '  return AST.patch(bugs);',
  '}',
  'import { GoogleGenAI } from "@google/genai";',
  'export async function POST(req, res) {',
  '  const { problem, code } = req.body;',
  '  const result = await model.generate();',
  '  return res.json(result);',
  '}',
  'while (isAnalyzing) {',
  '  optimizeRuntimeComplexity();',
  '  squashBugs(AST);',
  '}',
  '01000011 01101111 01100100 01100101',
  '01000110 01101001 01111000 01100101 01110010',
  'SELECT * FROM solutions WHERE bug_count = 0;',
  'git commit -m "Fix memory leak and null dereference"',
  'npm run test -- --coverage=100%',
  'class CodeFixerEngine extends AIModel {',
  '  public async executeRepairSequence() {',
  '    this.verifyAssertions();',
  '  }',
  '}',
];

export const Background3D: React.FC<Background3DProps> = ({
  speed = 1.0,
  density = 60,
  themeColor = 'emerald',
  isLightMode = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mountNode = mountRef.current;
    if (!mountNode) return;

    // 1. Scene & Fog Setup
    const scene = new THREE.Scene();
    // In light mode, use distant linear fog so dark code streams remain sharp and don't wash into white fog
    if (isLightMode) {
      scene.fog = new THREE.Fog(0xf1f5f9, 90, 250);
    } else {
      scene.fog = new THREE.FogExp2(0x030712, 0.006);
    }

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 45);

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // In light mode, clear to soft light slate (#f1f5f9)
    const clearColorHex = isLightMode ? 0xf1f5f9 : 0x030712;
    renderer.setClearColor(clearColorHex, 1.0);
    mountNode.appendChild(renderer.domElement);

    // Colors
    let primaryColorStr = isLightMode ? '#0f766e' : '#34d399'; // Deep Teal in light mode, Emerald in dark
    let secondaryColorStr = isLightMode ? '#0284c7' : '#a7f3d0'; // Ocean Blue in light mode
    let primaryHex = isLightMode ? 0x0f766e : 0x10b981;

    if (!isLightMode) {
      if (themeColor === 'cyan') {
        primaryColorStr = '#38bdf8';
        secondaryColorStr = '#bae6fd';
        primaryHex = 0x06b6d4;
      } else if (themeColor === 'violet') {
        primaryColorStr = '#c084fc';
        secondaryColorStr = '#f5d0fe';
        primaryHex = 0xa855f7;
      }
    }

    // 4. Create Code Rain Streams in 3D Space (Optimized with Texture Caching for Instant Page Load)
    const streamsGroup = new THREE.Group();

    // Helper to generate crisp 512x512 canvas textures
    const createCodeColumnTexture = (lines: string[], colorStr: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'bold 22px "Fira Code", "JetBrains Mono", Consolas, monospace';

      const lineHeight = 36;
      let y = 32;

      lines.forEach((line, idx) => {
        if (line.trim() === '') {
          y += lineHeight * 0.7;
          return;
        }

        if (idx === lines.length - 1) {
          if (isLightMode) {
            ctx.shadowColor = 'rgba(2, 6, 23, 0.3)';
            ctx.shadowBlur = 3;
            ctx.fillStyle = '#020617';
          } else {
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 12;
            ctx.fillStyle = '#ffffff';
          }
          ctx.globalAlpha = 1.0;
        } else {
          if (isLightMode) {
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.fillStyle = idx % 2 === 0 ? '#0f766e' : '#0369a1';
            ctx.globalAlpha = 0.95;
          } else {
            ctx.shadowBlur = 6;
            ctx.shadowColor = colorStr;
            ctx.fillStyle = colorStr;
            ctx.globalAlpha = 0.88;
          }
        }

        ctx.fillText(line.substring(0, 36), 12, y);
        y += lineHeight;
      });

      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      return texture;
    };

    // Pre-create 8 cached textures instead of 66 heavy 1024x1024 textures for 95% speed boost
    const textureCache: THREE.CanvasTexture[] = [];
    const cacheSize = 8;
    for (let i = 0; i < cacheSize; i++) {
      const lineCount = Math.floor(Math.random() * 4) + 6;
      const startIdx = Math.floor(Math.random() * (CODE_SNIPPETS.length - lineCount));
      const rawLines = CODE_SNIPPETS.slice(startIdx, startIdx + lineCount);
      const spacedLines: string[] = [];
      rawLines.forEach((l, idx) => {
        spacedLines.push(l);
        if (idx % 2 === 1) spacedLines.push('');
      });

      const tex = createCodeColumnTexture(spacedLines, primaryColorStr);
      if (tex) textureCache.push(tex);
    }

    interface CodeStream {
      mesh: THREE.Mesh;
      speed: number;
      resetY: number;
      startY: number;
      mat: THREE.MeshBasicMaterial;
    }

    const codeStreams: CodeStream[] = [];

    const columnCount = 20;
    const streamsPerColumn = 3;
    const sharedGeometry = new THREE.PlaneGeometry(28, 28);

    for (let col = 0; col < columnCount; col++) {
      const colX = -90 + (col / (columnCount - 1)) * 180 + (Math.random() - 0.5) * 2;
      const colZ = -15 + (Math.random() - 0.5) * 30;
      const colSpeed = (Math.random() * 0.1 + 0.1) * speed;

      for (let s = 0; s < streamsPerColumn; s++) {
        const texIndex = (col * streamsPerColumn + s) % textureCache.length;
        const texture = textureCache[texIndex];
        if (!texture) continue;

        const mat = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          opacity: isLightMode ? 0.95 : (Math.random() * 0.15 + 0.85),
          side: THREE.DoubleSide,
          blending: isLightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
        });

        const mesh = new THREE.Mesh(sharedGeometry, mat);
        const initialY = 70 - s * 45 + (Math.random() - 0.5) * 8;

        mesh.position.set(colX, initialY, colZ);
        mesh.rotation.y = (Math.random() - 0.5) * 0.1;

        streamsGroup.add(mesh);

        codeStreams.push({
          mesh,
          speed: colSpeed,
          resetY: 70,
          startY: -65,
          mat,
        });
      }
    }

    scene.add(streamsGroup);

    // 5. Futuristic Cyber Grid Floor & Scene Lighting Setup
    const ambientLight = new THREE.AmbientLight(isLightMode ? 0xffffff : 0x1e293b, 2.0);
    scene.add(ambientLight);

    const gridColor1 = isLightMode ? 0x0f766e : primaryHex;
    const gridColor2 = isLightMode ? 0x94a3b8 : 0x1e293b;
    const gridHelper = new THREE.GridHelper(200, 40, gridColor1, gridColor2);
    gridHelper.position.y = -22;
    if (gridHelper.material instanceof THREE.Material) {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = isLightMode ? 0.5 : 0.3;
    }
    scene.add(gridHelper);

    // 6. Interactive Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 7. Resize Handler
    const handleResize = () => {
      if (!mountNode) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation Loop
    let animationFrameId: number;

    const animate = () => {
      // Move 3D bright code streams downward
      codeStreams.forEach((stream) => {
        stream.mesh.position.y -= stream.speed;

        // Reset stream when it travels past bottom (keep X position fixed in its column lane)
        if (stream.mesh.position.y < stream.startY) {
          stream.mesh.position.y = stream.resetY;
        }
      });

      // Smooth camera mouse parallax
      targetX += (mouseX * 6 - targetX) * 0.04;
      targetY += (-mouseY * 4 - targetY) * 0.04;

      camera.position.x = targetX;
      camera.position.y = 5 + targetY;
      camera.lookAt(0, 0, -20);

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // 9. Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      if (mountNode && renderer.domElement) {
        mountNode.removeChild(renderer.domElement);
      }

      textureCache.forEach((tex) => tex.dispose());
      sharedGeometry.dispose();
      codeStreams.forEach((s) => {
        s.mat.dispose();
      });
      renderer.dispose();
    };
  }, [speed, density, themeColor, isLightMode]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-90"
      aria-hidden="true"
    />
  );
};
