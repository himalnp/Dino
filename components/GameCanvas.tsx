
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameStatus, DinoState, Obstacle, Cloud } from '../types';
import { GRAVITY, JUMP_FORCE, BASE_SPEED, GROUND_Y, DINO_WIDTH, DINO_HEIGHT, TICK_RATE } from '../constants';

interface GameCanvasProps {
  status: GameStatus;
  onGameOver: (score: number) => void;
  isGodMode: boolean;
  currentScore: number;
  onScoreUpdate: (score: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ status, onGameOver, isGodMode, currentScore, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef(currentScore);
  const dinoRef = useRef<DinoState>({ y: 0, dy: 0, isJumping: false, isDucking: false, animFrame: 0 });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const cloudsRef = useRef<Cloud[]>([]);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>();
  const speedRef = useRef(BASE_SPEED);
  const groundOffsetRef = useRef(0);

  // Sync internal score ref
  useEffect(() => {
    scoreRef.current = currentScore;
  }, [currentScore]);

  // Handle inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== GameStatus.PLAYING) return;
      if ((e.code === 'Space' || e.code === 'ArrowUp') && !dinoRef.current.isJumping) {
        dinoRef.current.isJumping = true;
        dinoRef.current.dy = JUMP_FORCE;
      }
      if (e.code === 'ArrowDown') {
        dinoRef.current.isDucking = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown') {
        dinoRef.current.isDucking = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [status]);

  const initGame = useCallback(() => {
    obstaclesRef.current = [];
    cloudsRef.current = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: 50 + Math.random() * 150,
      z: 0.5 + Math.random() * 2,
      speed: 0.2 + Math.random() * 0.5
    }));
    speedRef.current = BASE_SPEED;
    groundOffsetRef.current = 0;
  }, []);

  const update = (deltaTime: number) => {
    if (status !== GameStatus.PLAYING) return;

    // Update Speed
    speedRef.current = BASE_SPEED + (scoreRef.current / 1000) * 0.15;

    // Update Score
    scoreRef.current += 1;
    if (scoreRef.current % 10 === 0) onScoreUpdate(scoreRef.current);

    // Ground movement
    groundOffsetRef.current = (groundOffsetRef.current + speedRef.current) % 100;

    // Update Dino
    const dino = dinoRef.current;
    if (dino.isJumping) {
      dino.dy += GRAVITY;
      dino.y += dino.dy;
      if (dino.y >= 0) {
        dino.y = 0;
        dino.dy = 0;
        dino.isJumping = false;
      }
    }
    dino.animFrame = (dino.animFrame + 0.15) % 2;

    // Update Clouds
    cloudsRef.current.forEach(cloud => {
      cloud.x -= cloud.speed * (speedRef.current * 0.1);
      if (cloud.x < -200) {
        cloud.x = window.innerWidth + 200;
        cloud.y = 50 + Math.random() * 150;
      }
    });

    // Update Obstacles
    if (Math.random() < 0.02 && (obstaclesRef.current.length === 0 || window.innerWidth - (obstaclesRef.current[obstaclesRef.current.length - 1]?.x || 0) > 400)) {
      obstaclesRef.current.push({
        id: Date.now(),
        x: window.innerWidth + 100,
        type: 'cactus',
        height: 40 + Math.random() * 60,
        width: 30 + Math.random() * 20,
        segments: 1 + Math.floor(Math.random() * 3)
      });
    }

    obstaclesRef.current = obstaclesRef.current.filter(obs => {
      obs.x -= speedRef.current;
      
      // Collision detection (if not God mode)
      const hitBoxPadding = 10;
      const dinoLeft = 50 + hitBoxPadding;
      const dinoRight = 50 + DINO_WIDTH - hitBoxPadding;
      const dinoBottom = (window.innerHeight * GROUND_Y) + dino.y - (dino.isDucking ? DINO_HEIGHT / 2 : 0);
      const dinoTop = dinoBottom - (dino.isDucking ? DINO_HEIGHT / 2 : DINO_HEIGHT);

      const obsLeft = obs.x;
      const obsRight = obs.x + obs.width;
      const obsTop = (window.innerHeight * GROUND_Y) - obs.height;
      const obsBottom = (window.innerHeight * GROUND_Y);

      if (
        dinoRight > obsLeft && 
        dinoLeft < obsRight && 
        dinoBottom > obsTop && 
        dinoTop < obsBottom
      ) {
        if (!isGodMode) {
          onGameOver(scoreRef.current);
          return false;
        } else {
          // In God Mode, obstacles explode or just disappear
          return false;
        }
      }

      return obs.x > -100;
    });
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);

    // Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#0f172a');
    skyGrad.addColorStop(0.5, '#1e1b4b');
    skyGrad.addColorStop(1, '#334155');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    const groundY = height * GROUND_Y;

    // Draw Clouds (Parallax)
    cloudsRef.current.forEach(cloud => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 60 / cloud.z, 30 / cloud.z, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Ground with Perspective Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    // Horizon line
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width, groundY);
    ctx.stroke();

    // Vanishing Point Grid
    const vX = width / 2;
    const vY = groundY - 100;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(vX, vY);
      ctx.lineTo(vX + i * 500, height);
      ctx.stroke();
    }

    // Horizontal sliding lines
    for (let j = 0; j < 10; j++) {
      const hLineY = groundY + ((j * 50 + (groundOffsetRef.current * 2)) % 400);
      if (hLineY > groundY) {
        ctx.beginPath();
        ctx.moveTo(0, hLineY);
        ctx.lineTo(width, hLineY);
        ctx.stroke();
      }
    }

    // Draw Obstacles (Cacti)
    obstaclesRef.current.forEach(obs => {
      const x = obs.x;
      const y = groundY;
      
      ctx.fillStyle = '#22c55e';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#15803d';
      
      // Main trunk
      ctx.fillRect(x + obs.width/3, y - obs.height, obs.width/3, obs.height);
      
      // Arms
      if (obs.segments > 1) {
        ctx.fillRect(x, y - obs.height * 0.7, obs.width/3, 10);
        ctx.fillRect(x, y - obs.height * 0.8, 5, 20);
      }
      if (obs.segments > 2) {
        ctx.fillRect(x + obs.width * 0.6, y - obs.height * 0.5, obs.width/3, 10);
        ctx.fillRect(x + obs.width - 5, y - obs.height * 0.6, 5, 20);
      }
      ctx.shadowBlur = 0;
    });

    // Draw Dino
    const dino = dinoRef.current;
    const dx = 50;
    const dy = groundY + dino.y;
    const dWidth = DINO_WIDTH;
    const dHeight = dino.isDucking ? DINO_HEIGHT / 2 : DINO_HEIGHT;

    ctx.save();
    if (isGodMode) {
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#facc15';
    }
    
    // Dino Body
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(dx, dy - dHeight, dWidth, dHeight);
    
    // Eyes
    ctx.fillStyle = '#000';
    const blink = Math.sin(Date.now() / 200) > 0.95 ? 1 : dHeight / 10;
    ctx.fillRect(dx + dWidth * 0.7, dy - dHeight * 0.8, 4, blink);

    // Legs (Walking animation)
    if (!dino.isJumping && !dino.isDucking) {
      const legOffset = Math.floor(dino.animFrame) === 0 ? 0 : 10;
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(dx + 5, dy, 8, 10 - legOffset);
      ctx.fillRect(dx + dWidth - 13, dy, 8, legOffset);
    } else if (dino.isJumping) {
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(dx + 5, dy, 8, 5);
      ctx.fillRect(dx + dWidth - 13, dy, 8, 5);
    }

    ctx.restore();
  };

  const animate = useCallback((time: number) => {
    if (lastTimeRef.current !== undefined) {
      const deltaTime = time - lastTimeRef.current;
      update(deltaTime);
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) draw(ctx);
      }
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, [status, isGodMode]);

  useEffect(() => {
    if (status === GameStatus.START) {
      initGame();
      // Initial draw
      setTimeout(() => {
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) draw(ctx);
        }
      }, 100);
    }
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [status, animate]);

  // Handle mobile touch
  const handleTouchStart = (e: React.TouchEvent) => {
    if (status !== GameStatus.PLAYING) return;
    const touchY = e.touches[0].clientY;
    if (touchY < window.innerHeight / 2) {
       if (!dinoRef.current.isJumping) {
        dinoRef.current.isJumping = true;
        dinoRef.current.dy = JUMP_FORCE;
      }
    } else {
      dinoRef.current.isDucking = true;
    }
  };

  const handleTouchEnd = () => {
    dinoRef.current.isDucking = false;
  };

  return (
    <canvas 
      ref={canvasRef} 
      width={window.innerWidth} 
      height={window.innerHeight}
      className="block w-full h-full"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    />
  );
};

export default GameCanvas;
