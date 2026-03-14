import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // eslint-disable-next-line no-loop-func
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function App() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 }); // Will be randomized on mount
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  const directionRef = useRef(direction);
  
  // Initialize food
  useEffect(() => {
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setHasStarted(true);
    setIsPaused(false);
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (gameOver) return;
      
      if (!hasStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
         setHasStarted(true);
      }

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) {
             setDirection({ x: 0, y: -1 });
             directionRef.current = { x: 0, y: -1 };
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) {
             setDirection({ x: 0, y: 1 });
             directionRef.current = { x: 0, y: 1 };
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) {
             setDirection({ x: -1, y: 0 });
             directionRef.current = { x: -1, y: 0 };
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) {
             setDirection({ x: 1, y: 0 });
             directionRef.current = { x: 1, y: 0 };
          }
          break;
        case ' ':
          setIsPaused(p => !p);
          break;
      }
    },
    [gameOver, hasStarted]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check collision with walls
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check if food eaten
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, speed);

    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, hasStarted, score, highScore]);

  // Handle mobile controls
  const handleControlClick = (newDir: Point) => {
    if (gameOver) return;
    if (!hasStarted) setHasStarted(true);
    
    const currentDir = directionRef.current;
    if (newDir.x !== 0 && currentDir.x === -newDir.x) return;
    if (newDir.y !== 0 && currentDir.y === -newDir.y) return;
    
    setDirection(newDir);
    directionRef.current = newDir;
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans text-zinc-100">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-emerald-400 tracking-tight">Snake</h1>
            <p className="text-zinc-400 text-sm">Use arrow keys or WASD to move</p>
          </div>
          <div className="flex gap-4 text-right">
            <div className="bg-zinc-900 px-4 py-2 rounded-xl border border-zinc-800">
              <div className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Score</div>
              <div className="text-2xl font-mono text-emerald-400">{score}</div>
            </div>
            <div className="bg-zinc-900 px-4 py-2 rounded-xl border border-zinc-800 hidden sm:block">
              <div className="text-xs text-zinc-500 uppercase font-bold tracking-wider flex items-center gap-1">
                <Trophy size={12} /> Best
              </div>
              <div className="text-2xl font-mono text-amber-400">{highScore}</div>
            </div>
          </div>
        </div>

        {/* Game Board */}
        <div className="relative aspect-square bg-zinc-900 rounded-2xl border-2 border-zinc-800 overflow-hidden shadow-2xl">
          {/* Grid */}
          <div 
            className="absolute inset-0 grid"
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
            }}
          >
            {/* Food */}
            <div 
              className="bg-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.6)]"
              style={{
                gridColumnStart: food.x + 1,
                gridRowStart: food.y + 1,
                transform: 'scale(0.8)'
              }}
            />
            
            {/* Snake */}
            {snake.map((segment, index) => {
              const isHead = index === 0;
              return (
                <div
                  key={`${segment.x}-${segment.y}-${index}`}
                  className={`${isHead ? 'bg-emerald-400' : 'bg-emerald-500/80'} rounded-sm`}
                  style={{
                    gridColumnStart: segment.x + 1,
                    gridRowStart: segment.y + 1,
                    transform: isHead ? 'scale(0.95)' : 'scale(0.85)',
                    transition: 'all 0.1s linear'
                  }}
                />
              );
            })}
          </div>

          {/* Overlays */}
          {!hasStarted && !gameOver && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
              <button 
                onClick={() => setHasStarted(true)}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 px-8 rounded-full transition-transform hover:scale-105 active:scale-95"
              >
                Start Game
              </button>
            </div>
          )}

          {isPaused && hasStarted && !gameOver && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
              <h2 className="text-3xl font-bold text-white mb-4">PAUSED</h2>
              <button 
                onClick={() => setIsPaused(false)}
                className="bg-zinc-100 hover:bg-white text-zinc-950 font-bold py-2 px-6 rounded-full transition-transform hover:scale-105 active:scale-95"
              >
                Resume
              </button>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-20">
              <h2 className="text-4xl font-bold text-rose-500 mb-2">Game Over</h2>
              <p className="text-zinc-300 mb-6 text-lg">Final Score: <span className="font-mono text-emerald-400 font-bold">{score}</span></p>
              <button 
                onClick={resetGame}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 px-8 rounded-full transition-transform hover:scale-105 active:scale-95"
              >
                <RotateCcw size={20} /> Play Again
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="mt-8 grid grid-cols-3 gap-2 max-w-[200px] mx-auto sm:hidden">
          <div />
          <button 
            className="bg-zinc-800/80 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center border border-zinc-700"
            onClick={() => handleControlClick({ x: 0, y: -1 })}
          >
            <ArrowUp size={24} />
          </button>
          <div />
          <button 
            className="bg-zinc-800/80 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center border border-zinc-700"
            onClick={() => handleControlClick({ x: -1, y: 0 })}
          >
            <ArrowLeft size={24} />
          </button>
          <button 
            className="bg-zinc-800/80 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center border border-zinc-700"
            onClick={() => handleControlClick({ x: 0, y: 1 })}
          >
            <ArrowDown size={24} />
          </button>
          <button 
            className="bg-zinc-800/80 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center border border-zinc-700"
            onClick={() => handleControlClick({ x: 1, y: 0 })}
          >
            <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </div>
  );
}
