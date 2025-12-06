import { useEffect, useRef, useState } from 'react';

const SacredGeometry = ({ isRecording }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [pattern, setPattern] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let rotation = 0;
    let pulsePhase = 0;
    let hueShift = 0;

    const patterns = [
      drawFlowerOfLife,
      drawMetatronsCube,
      drawSriYantra,
      drawTesseract,
      drawFibonacciSpiral,
      drawPlatonicSolids
    ];

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Background gradient
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width / 2
      );
      gradient.addColorStop(0, 'rgba(75, 0, 130, 0.3)');
      gradient.addColorStop(0.5, 'rgba(138, 43, 226, 0.2)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rotation);
      
      // Draw current pattern
      patterns[pattern % patterns.length](ctx, pulsePhase, hueShift, isRecording);
      
      ctx.restore();

      // Blue fire effect when recording
      if (isRecording) {
        drawBlueFireEffect(ctx, pulsePhase);
      }

      rotation += isRecording ? 0.01 : 0.002;
      pulsePhase += 0.05;
      hueShift += 0.5;

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Change pattern every 10 seconds
    const patternInterval = setInterval(() => {
      setPattern(prev => prev + 1);
    }, 10000);

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      clearInterval(patternInterval);
      window.removeEventListener('resize', handleResize);
    };
  }, [isRecording, pattern]);

  // Flower of Life
  const drawFlowerOfLife = (ctx, phase, hue, active) => {
    const radius = active ? 60 + Math.sin(phase) * 10 : 50;
    const circles = 7;
    
    for (let i = 0; i < circles; i++) {
      const angle = (Math.PI * 2 * i) / circles;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `hsla(${(hue + i * 30) % 360}, 80%, 60%, 0.6)`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${hue % 360}, 100%, 70%, 0.8)`;
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Metatron's Cube
  const drawMetatronsCube = (ctx, phase, hue, active) => {
    const size = active ? 150 + Math.sin(phase) * 20 : 150;
    const points = [];
    
    // Create vertices
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6;
      points.push({
        x: Math.cos(angle) * size,
        y: Math.sin(angle) * size
      });
    }
    points.push({ x: 0, y: 0 });
    
    // Draw connections
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        ctx.beginPath();
        ctx.moveTo(points[i].x, points[i].y);
        ctx.lineTo(points[j].x, points[j].y);
        ctx.strokeStyle = `hsla(${(hue + i * 20) % 360}, 70%, 50%, 0.4)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    
    // Draw circles at vertices
    points.forEach((point, i) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${(hue + i * 30) % 360}, 80%, 60%, 0.8)`;
      ctx.fill();
    });
  };

  // Sri Yantra
  const drawSriYantra = (ctx, phase, hue, active) => {
    const size = active ? 120 + Math.sin(phase) * 15 : 120;
    const triangles = 9;
    
    for (let i = 0; i < triangles; i++) {
      const scale = 1 - (i * 0.08);
      const rotation = i % 2 === 0 ? 0 : Math.PI;
      
      ctx.save();
      ctx.rotate(rotation);
      
      ctx.beginPath();
      ctx.moveTo(0, -size * scale);
      ctx.lineTo(-size * scale * 0.866, size * scale * 0.5);
      ctx.lineTo(size * scale * 0.866, size * scale * 0.5);
      ctx.closePath();
      
      ctx.strokeStyle = `hsla(${(hue + i * 40) % 360}, 90%, 60%, 0.7)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.restore();
    }
  };

  // Tesseract (4D Hypercube projection)
  const drawTesseract = (ctx, phase, hue, active) => {
    const size = active ? 100 + Math.sin(phase) * 15 : 100;
    
    const outer = [
      [-size, -size], [size, -size], [size, size], [-size, size]
    ];
    const inner = [
      [-size * 0.5, -size * 0.5], [size * 0.5, -size * 0.5], 
      [size * 0.5, size * 0.5], [-size * 0.5, size * 0.5]
    ];
    
    // Draw outer square
    ctx.beginPath();
    outer.forEach((point, i) => {
      if (i === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    });
    ctx.closePath();
    ctx.strokeStyle = `hsla(${hue % 360}, 80%, 60%, 0.8)`;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw inner square
    ctx.beginPath();
    inner.forEach((point, i) => {
      if (i === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    });
    ctx.closePath();
    ctx.strokeStyle = `hsla(${(hue + 60) % 360}, 80%, 60%, 0.8)`;
    ctx.stroke();
    
    // Connect corners
    outer.forEach((outerPoint, i) => {
      ctx.beginPath();
      ctx.moveTo(outerPoint[0], outerPoint[1]);
      ctx.lineTo(inner[i][0], inner[i][1]);
      ctx.strokeStyle = `hsla(${(hue + i * 30) % 360}, 70%, 50%, 0.6)`;
      ctx.stroke();
    });
  };

  // Fibonacci Spiral
  const drawFibonacciSpiral = (ctx, phase, hue, active) => {
    const scale = active ? 0.15 + Math.sin(phase) * 0.03 : 0.15;
    let a = 1, b = 1;
    let angle = 0;
    let x = 0, y = 0;
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    
    for (let i = 0; i < 12; i++) {
      const radius = b * scale * 100;
      const nextAngle = angle + Math.PI / 2;
      
      x = Math.cos(angle) * radius;
      y = Math.sin(angle) * radius;
      
      ctx.arc(x, y, radius, angle, nextAngle);
      
      const temp = b;
      b = a + b;
      a = temp;
      angle = nextAngle;
    }
    
    ctx.strokeStyle = `hsla(${hue % 360}, 90%, 60%, 0.8)`;
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Platonic Solids
  const drawPlatonicSolids = (ctx, phase, hue, active) => {
    const size = active ? 100 + Math.sin(phase) * 15 : 100;
    const sides = 5;
    
    // Draw multiple rotating polygons
    for (let layer = 0; layer < 3; layer++) {
      const layerSize = size * (1 - layer * 0.25);
      const layerRotation = phase * (layer + 1) * 0.01;
      
      ctx.save();
      ctx.rotate(layerRotation);
      
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const angle = (Math.PI * 2 * i) / sides;
        const x = Math.cos(angle) * layerSize;
        const y = Math.sin(angle) * layerSize;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      
      ctx.strokeStyle = `hsla(${(hue + layer * 60) % 360}, 80%, 60%, ${0.8 - layer * 0.2})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.restore();
    }
  };

  // Blue Fire Effect
  const drawBlueFireEffect = (ctx, phase) => {
    const particles = 50;
    
    for (let i = 0; i < particles; i++) {
      const angle = (Math.PI * 2 * i) / particles + phase * 0.1;
      const radius = 200 + Math.sin(phase + i) * 50;
      const x = ctx.canvas.width / 2 + Math.cos(angle) * radius;
      const y = ctx.canvas.height / 2 + Math.sin(angle) * radius;
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 20);
      gradient.addColorStop(0, 'rgba(100, 200, 255, 0.8)');
      gradient.addColorStop(0.5, 'rgba(50, 150, 255, 0.4)');
      gradient.addColorStop(1, 'rgba(0, 100, 200, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className=\"fixed inset-0 w-full h-full pointer-events-none\"
      style={{ opacity: isRecording ? 0.8 : 0.4 }}
    />
  );
};

export default SacredGeometry;
