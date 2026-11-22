import { useEffect, useRef } from 'react';
import './CinematicSpaceBackground.css';

/**
 * CinematicSpaceBackground
 * Renders a realistic, high-precision deep space environment featuring:
 * - Earth's curved planetary horizon
 * - Thin electric-blue Rayleigh atmospheric scattering glow
 * - Natural sunlight limb specular highlight
 * - Distant stars, star clusters, subtle nebulae and cosmic dust
 */
export default function CinematicSpaceBackground({ showEarth = true, density = 'normal' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initStars();
    };

    window.addEventListener('resize', handleResize);

    // Starfield configuration
    const count = density === 'high' ? 320 : 180;
    let stars = [];

    const starColors = [
      '#FFFFFF',
      '#E0F2FE', // Ice blue
      '#BAE6FD', // Electric sky
      '#FEF08A', // Golden dwarf
      '#CBD5E1', // Dim distant
    ];

    function initStars() {
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * (showEarth ? height * 0.85 : height),
          r: Math.random() < 0.85 ? Math.random() * 1.1 + 0.4 : Math.random() * 1.8 + 1.2,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          alpha: Math.random() * 0.7 + 0.3,
          twinkleSpeed: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
        });
      }
    }

    initStars();

    // Check for reduced motion
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // 1. Deep Space Gradient Background
      const bgGrad = ctx.createRadialGradient(
        width * 0.75,
        height * 0.15,
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height)
      );
      bgGrad.addColorStop(0, '#071329');
      bgGrad.addColorStop(0.35, '#030611');
      bgGrad.addColorStop(0.8, '#010206');
      bgGrad.addColorStop(1, '#000000');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Distant Cosmic Nebula Glows
      const nebula1 = ctx.createRadialGradient(
        width * 0.2,
        height * 0.25,
        10,
        width * 0.2,
        height * 0.25,
        Math.min(width, height) * 0.45
      );
      nebula1.addColorStop(0, 'rgba(37, 99, 235, 0.07)');
      nebula1.addColorStop(0.6, 'rgba(56, 189, 248, 0.03)');
      nebula1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebula1;
      ctx.fillRect(0, 0, width, height);

      const nebula2 = ctx.createRadialGradient(
        width * 0.82,
        height * 0.4,
        20,
        width * 0.82,
        height * 0.4,
        Math.min(width, height) * 0.35
      );
      nebula2.addColorStop(0, 'rgba(34, 211, 238, 0.05)');
      nebula2.addColorStop(0.7, 'rgba(7, 19, 41, 0.02)');
      nebula2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, width, height);

      // 3. Render Stars
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        if (!prefersReducedMotion) {
          star.alpha += star.twinkleSpeed;
          if (star.alpha > 0.95 || star.alpha < 0.25) {
            star.twinkleSpeed = -star.twinkleSpeed;
          }
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, star.alpha));
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // 4. Earth Curved Horizon Viewed From Space
      if (showEarth) {
        // Planetary horizon arc parameters
        // Center of the planetary sphere is placed far below the viewport
        const earthRadius = Math.max(width * 1.35, height * 1.8);
        const earthCenterX = width * 0.5;
        const earthCenterY = height + earthRadius - Math.min(height * 0.28, 220);

        ctx.save();

        // 4a. Atmospheric Outer Glow (Rayleigh scattering)
        const atmoGlowRadius = earthRadius + 45;
        const atmoGrad = ctx.createRadialGradient(
          earthCenterX,
          earthCenterY,
          earthRadius - 10,
          earthCenterX,
          earthCenterY,
          atmoGlowRadius
        );
        atmoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
        atmoGrad.addColorStop(0.2, 'rgba(37, 99, 235, 0.3)');
        atmoGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.12)');
        atmoGrad.addColorStop(0.85, 'rgba(7, 19, 41, 0.04)');
        atmoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.arc(earthCenterX, earthCenterY, atmoGlowRadius, 0, Math.PI * 2);
        ctx.fillStyle = atmoGrad;
        ctx.fill();

        // 4b. Thin Sharp Electric-Blue Atmospheric Limb Line
        ctx.beginPath();
        ctx.arc(earthCenterX, earthCenterY, earthRadius, Math.PI, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // 4c. Secondary Cyan Ionosphere Fringe
        ctx.beginPath();
        ctx.arc(earthCenterX, earthCenterY, earthRadius + 4, Math.PI, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // 4d. Earth Body / Curved Horizon Surface
        ctx.beginPath();
        ctx.arc(earthCenterX, earthCenterY, earthRadius, 0, Math.PI * 2);
        const earthBodyGrad = ctx.createRadialGradient(
          earthCenterX - width * 0.2,
          earthCenterY - earthRadius * 0.95,
          earthRadius * 0.1,
          earthCenterX,
          earthCenterY,
          earthRadius
        );
        // Sunlight illuminated edge fading into ocean night
        earthBodyGrad.addColorStop(0, '#0A2540');
        earthBodyGrad.addColorStop(0.08, '#06192E');
        earthBodyGrad.addColorStop(0.25, '#040F1E');
        earthBodyGrad.addColorStop(0.65, '#02070F');
        earthBodyGrad.addColorStop(1, '#010307');

        ctx.fillStyle = earthBodyGrad;
        ctx.fill();

        // 4e. Natural Sunlight Specular Highlight along Limb Edge
        const sunHighlight = ctx.createLinearGradient(
          width * 0.15,
          height - 180,
          width * 0.65,
          height - 120
        );
        sunHighlight.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        sunHighlight.addColorStop(0.25, 'rgba(56, 189, 248, 0.4)');
        sunHighlight.addColorStop(0.65, 'rgba(37, 99, 235, 0.15)');
        sunHighlight.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.arc(earthCenterX, earthCenterY, earthRadius, Math.PI * 1.12, Math.PI * 1.55);
        ctx.strokeStyle = sunHighlight;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    }

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [showEarth, density]);

  return <canvas ref={canvasRef} className="cinematic-space-canvas" aria-hidden="true" />;
}
