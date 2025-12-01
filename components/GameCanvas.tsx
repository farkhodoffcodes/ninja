import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Entity, FruitType, Particle, BladePoint, GameState, FruitHalf, FloatingText } from '../types';
import { GRAVITY, BLADE_LIFE, BLADE_WIDTH, BLADE_COLOR, FRUIT_CONFIG, SPAWN_RATE_INITIAL, MIN_SPAWN_RATE, PARTICLE_COLORS } from '../constants';
import { lineIntersectsCircle, randomRange, normalize } from '../utils/math';
import { audioService } from '../services/audio';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  setScore: (score: number) => void;
  setHighScore: (score: number) => void;
  highScore: number;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, setGameState, setScore, setHighScore, highScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game State Refs (Mutable for performance in game loop)
  const fruitsRef = useRef<(Entity | FruitHalf)[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const bladeRef = useRef<BladePoint[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef({ count: 0, timer: 0 });
  
  // Input tracking
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const spawnTimerRef = useRef(0);
  const difficultyTimerRef = useRef(0);
  const currentSpawnRateRef = useRef(SPAWN_RATE_INITIAL);
  const animationFrameRef = useRef<number>(0);

  // Initialize/Reset Game
  const resetGame = useCallback(() => {
    fruitsRef.current = [];
    particlesRef.current = [];
    bladeRef.current = [];
    floatingTextsRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    comboRef.current = { count: 0, timer: 0 };
    currentSpawnRateRef.current = SPAWN_RATE_INITIAL;
    difficultyTimerRef.current = 0;
  }, [setScore]);

  // Spawning Logic
  const spawnFruit = (width: number, height: number) => {
    const x = randomRange(50, width - 50);
    const y = height + 50;
    
    // Random launch velocity slightly towards center
    // Reduced speed multipliers for slower movement
    const xVel = (width / 2 - x) * randomRange(0.003, 0.008); 
    const yVel = randomRange(-9, -14); // Reduced upward force (slower launch)

    // Determine Type
    const rand = Math.random();
    let type = FruitType.Apple;
    
    // Difficulty scaling: more bombs as game progresses
    const bombChance = Math.min(0.25, 0.05 + (SPAWN_RATE_INITIAL - currentSpawnRateRef.current) * 0.005);
    
    if (rand < bombChance) type = FruitType.Bomb;
    else if (rand < bombChance + 0.05) type = FruitType.Golden;
    else {
      const types = [FruitType.Apple, FruitType.Orange, FruitType.Watermelon, FruitType.Banana];
      type = types[Math.floor(Math.random() * types.length)];
    }

    const config = FRUIT_CONFIG[type];

    const fruit: Entity = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      x,
      y,
      vx: xVel,
      vy: yVel,
      radius: config.radius,
      rotation: 0,
      rotationSpeed: randomRange(-0.05, 0.05), // Slower rotation
      color: config.color,
      innerColor: config.innerColor,
      isSliced: false,
      markedForDeletion: false,
      scale: 1,
    };

    fruitsRef.current.push(fruit);
  };

  const createParticles = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: Math.random().toString(),
        x,
        y,
        vx: randomRange(-5, 5),
        vy: randomRange(-5, 5),
        life: 1.0,
        maxLife: 1.0,
        color,
        size: randomRange(2, 5),
      });
    }
  };

  const createFloatingText = (x: number, y: number, text: string, color: string, size: number) => {
    floatingTextsRef.current.push({
      id: Math.random().toString(),
      x,
      y,
      text,
      life: 1.0,
      color,
      size,
    });
  };

  // Main Loop
  const loop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle Game Over State rendering without updates
    if (gameState === GameState.GAME_OVER || gameState === GameState.MENU) {
      // Just render the background and maybe a blurred frame if we wanted
      // But for now, we stop the update logic.
      // Actually, let's keep rendering particles falling for effect if game over just happened
    }

    if (gameState === GameState.PLAYING) {
      // Update Difficulty
      difficultyTimerRef.current++;
      if (difficultyTimerRef.current % 600 === 0) { // Every 10 seconds approx
        currentSpawnRateRef.current = Math.max(MIN_SPAWN_RATE, currentSpawnRateRef.current - 2);
      }

      // Spawning
      spawnTimerRef.current++;
      if (spawnTimerRef.current >= currentSpawnRateRef.current) {
        spawnFruit(canvas.width, canvas.height);
        
        // Burst spawn chance: 30% chance to spawn an extra fruit
        if (Math.random() < 0.3) {
           spawnFruit(canvas.width, canvas.height);
        }

        spawnTimerRef.current = 0;
      }
    }

    // --- UPDATES ---

    // Update Fruits
    fruitsRef.current.forEach(f => {
      f.x += f.vx;
      f.y += f.vy;
      f.vy += GRAVITY;
      f.rotation += f.rotationSpeed;

      // Remove if off screen
      if (f.y > canvas.height + 100) {
        f.markedForDeletion = true;
        // If it was a normal fruit and missed, maybe lose a life? (Simplified: Just score based for now)
      }
    });

    // Update Particles
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += GRAVITY;
      p.life -= 0.02;
    });

    // Update Floating Text
    floatingTextsRef.current.forEach(t => {
      t.y -= 1;
      t.life -= 0.015;
    });

    // Update Blade
    bladeRef.current = bladeRef.current.map(p => ({ ...p, life: p.life - 1 })).filter(p => p.life > 0);

    // Update Combo Timer
    if (comboRef.current.timer > 0) {
      comboRef.current.timer--;
      if (comboRef.current.timer <= 0 && comboRef.current.count > 1) {
        // Combo ended
        comboRef.current.count = 0;
      }
    }

    // Cleanup
    fruitsRef.current = fruitsRef.current.filter(f => !f.markedForDeletion);
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    floatingTextsRef.current = floatingTextsRef.current.filter(t => t.life > 0);


    // --- RENDERING ---
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Blade Trail
    if (bladeRef.current.length > 1) {
      ctx.beginPath();
      ctx.moveTo(bladeRef.current[0].x, bladeRef.current[0].y);
      for (let i = 1; i < bladeRef.current.length; i++) {
        const p = bladeRef.current[i];
        ctx.lineTo(p.x, p.y);
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = BLADE_WIDTH;
      ctx.strokeStyle = BLADE_COLOR;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00eaff';
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Draw Particles
    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Draw Fruits
    fruitsRef.current.forEach(f => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);

      if ('side' in f) {
        // Drawing Half Fruit
        const half = f as FruitHalf;
        ctx.beginPath();
        // Draw a semicircle
        ctx.arc(0, 0, half.radius, half.side === 'left' ? Math.PI / 2 : -Math.PI / 2, half.side === 'left' ? -Math.PI / 2 : Math.PI / 2, true);
        ctx.closePath();
        
        ctx.fillStyle = half.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner flesh
        ctx.beginPath();
        ctx.arc(0, 0, half.radius - 5, half.side === 'left' ? Math.PI / 2 : -Math.PI / 2, half.side === 'left' ? -Math.PI / 2 : Math.PI / 2, true);
        ctx.fillStyle = half.innerColor;
        ctx.fill();
      } else {
        // Drawing Whole Fruit
        ctx.beginPath();
        ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.fill();
        
        // Highlights/Details
        if (f.type !== FruitType.Bomb) {
           ctx.beginPath();
           ctx.arc(0, 0, f.radius - 5, 0, Math.PI * 2);
           ctx.fillStyle = f.innerColor; // Simplified detail
           ctx.fill();
        }

        // Bomb Fuse
        if (f.type === FruitType.Bomb) {
          ctx.fillStyle = Math.random() > 0.5 ? '#ff0000' : '#880000'; // Pulsing
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          // Spark
          ctx.fillStyle = '#ffff00';
          ctx.fillRect(-2, -f.radius - 5, 4, 10);
        } else if (f.type === FruitType.Golden) {
           ctx.strokeStyle = '#fff';
           ctx.lineWidth = 3;
           ctx.stroke();
        }
      }
      ctx.restore();
    });

    // Draw Floating Texts
    floatingTextsRef.current.forEach(t => {
      ctx.globalAlpha = Math.max(0, t.life);
      ctx.fillStyle = t.color;
      ctx.font = `bold ${t.size}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y);
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.globalAlpha = 1;
    });

    animationFrameRef.current = requestAnimationFrame(loop);
  }, [gameState, setScore]);

  // Input Handling Helpers
  const handleSlice = (x: number, y: number) => {
    if (gameState !== GameState.PLAYING) return;

    const blade = bladeRef.current;
    if (blade.length < 2) return;
    
    const p1 = blade[blade.length - 2];
    const p2 = blade[blade.length - 1];

    // Check collision with all active whole fruits
    fruitsRef.current.forEach(f => {
      // Skip already sliced or halves
      if ('side' in f || f.isSliced) return;

      if (lineIntersectsCircle(p1, p2, f)) {
        // HIT!
        f.isSliced = true;
        f.markedForDeletion = true;

        if (f.type === FruitType.Bomb) {
          // Game Over logic
          audioService.playBomb();
          setGameState(GameState.GAME_OVER);
          // Explosion particles
          createParticles(f.x, f.y, '#000000', 30);
          createParticles(f.x, f.y, '#ff0000', 20);
          return;
        }

        // Play Sound
        audioService.playSlice();

        // Combo Logic
        comboRef.current.count++;
        comboRef.current.timer = 15; // 15 frames to continue combo
        
        let points = FRUIT_CONFIG[f.type].score;
        
        if (comboRef.current.count > 2) {
            points += comboRef.current.count; // Bonus points
            createFloatingText(f.x, f.y - 50, `${comboRef.current.count} COMBO!`, '#ffff00', 30);
            audioService.playCombo();
        }

        scoreRef.current += points;
        setScore(scoreRef.current);

        createFloatingText(f.x, f.y, `+${points}`, '#fff', 24);

        // Spawn Particles
        createParticles(f.x, f.y, f.innerColor, 10);
        createParticles(f.x, f.y, f.color, 5);

        // Create Halves
        // Calculate cut angle
        const cutAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        // const speed = Math.sqrt(f.vx * f.vx + f.vy * f.vy);
        const splitSpeed = 2; // Speed at which halves separate

        const half1: FruitHalf = {
          ...f,
          id: f.id + '_1',
          vx: f.vx + Math.cos(cutAngle - Math.PI/2) * splitSpeed,
          vy: f.vy + Math.sin(cutAngle - Math.PI/2) * splitSpeed,
          angle: cutAngle,
          side: 'left',
          rotationSpeed: f.rotationSpeed - 0.1,
          markedForDeletion: false,
          isSliced: true
        };

        const half2: FruitHalf = {
          ...f,
          id: f.id + '_2',
          vx: f.vx + Math.cos(cutAngle + Math.PI/2) * splitSpeed,
          vy: f.vy + Math.sin(cutAngle + Math.PI/2) * splitSpeed,
          angle: cutAngle,
          side: 'right',
          rotationSpeed: f.rotationSpeed + 0.1,
          markedForDeletion: false,
          isSliced: true
        };

        fruitsRef.current.push(half1, half2);
      }
    });
  };

  const addBladePoint = (x: number, y: number) => {
    bladeRef.current.push({ x, y, life: BLADE_LIFE });
    if (bladeRef.current.length > 10) bladeRef.current.shift();
    handleSlice(x, y);
  };

  // Event Listeners
  const onPointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    const rect = canvasRef.current?.getBoundingClientRect();
    if(rect) {
        lastPosRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        addBladePoint(lastPosRef.current.x, lastPosRef.current.y);
    }
    audioService.resume();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      addBladePoint(x, y);
      lastPosRef.current = { x, y };
    }
  };

  const onPointerUp = () => {
    isDraggingRef.current = false;
    bladeRef.current = []; // Clear blade on release
  };

  // Effect hooks
  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [loop]);

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
        resetGame();
    }
  }, [gameState, resetGame]);

  useEffect(() => {
    // Resize handler
    const handleResize = () => {
        if (canvasRef.current) {
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
        }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full cursor-crosshair touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    />
  );
};

export default GameCanvas;