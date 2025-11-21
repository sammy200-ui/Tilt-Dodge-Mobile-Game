import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Dimensions, Text, TouchableOpacity, Alert } from "react-native";
import { Accelerometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Game Constants
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 40;
const BLOCK_SIZE = 40;
const PLAYER_Y = screenHeight - 100;

export default function App() {
  // Game State
  const [playerX, setPlayerX] = useState((screenWidth - PLAYER_WIDTH) / 2);
  const [blocks, setBlocks] = useState([]);
  const [score, setScore] = useState(0); // Changed from seconds to score
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(0);

  // Refs for stable access inside interval
  const playerXRef = useRef(playerX);
  const gameOverRef = useRef(gameOver);

  // Update refs when state changes
  useEffect(() => {
    playerXRef.current = playerX;
  }, [playerX]);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  // Load Best Score
  useEffect(() => {
    loadBestScore();
  }, []);

  const loadBestScore = async () => {
    try {
      const saved = await AsyncStorage.getItem('bestScore');
      if (saved) setBestScore(parseInt(saved));
    } catch (e) { console.log(e); }
  };

  const saveBestScore = async (newScore) => {
    try {
      if (newScore > bestScore) {
        await AsyncStorage.setItem('bestScore', newScore.toString());
        setBestScore(newScore);
      }
    } catch (e) { console.log(e); }
  };

  // Accelerometer Logic
  useEffect(() => {
    if (gameOver) return;
    Accelerometer.setUpdateInterval(20);
    const subscription = Accelerometer.addListener(data => {
      const { x } = data;
      setPlayerX(prevX => {
        let newX = prevX - (x * 25);
        if (newX < 0) newX = 0;
        if (newX > screenWidth - PLAYER_WIDTH) newX = screenWidth - PLAYER_WIDTH;
        return newX;
      });
    });
    return () => subscription.remove();
  }, [gameOver]);

  // Game Loop
  useEffect(() => {
    if (gameOver) return;

    const loop = setInterval(() => {
      // 1. Spawn Blocks
      if (Math.random() < 0.05) {
        const newBlock = {
          id: Date.now() + Math.random(),
          x: Math.random() * (screenWidth - BLOCK_SIZE),
          y: -BLOCK_SIZE,
          passed: false, // Track if passed
        };
        setBlocks(prev => [...prev, newBlock]);
      }

      // 2. Move & Check
      setBlocks(prevBlocks => {
        const nextBlocks = [];

        prevBlocks.forEach(block => {
          const nextY = block.y + 7;

          // Check Collision using REF
          if (
            block.x < playerXRef.current + PLAYER_WIDTH &&
            block.x + BLOCK_SIZE > playerXRef.current &&
            nextY < PLAYER_Y + PLAYER_HEIGHT &&
            nextY + BLOCK_SIZE > PLAYER_Y
          ) {
            // Hit!
            if (!gameOverRef.current) {
              handleGameOver();
            }
            return; // Don't add to nextBlocks (effectively removed, but game over handles reset)
          }

          // Check if passed screen
          if (nextY > screenHeight) {
            // Block passed safely
            if (!block.passed) {
              setScore(s => s + 1);
            }
            return; // Remove from array
          }

          nextBlocks.push({ ...block, y: nextY });
        });

        return nextBlocks;
      });

    }, 16); // Fixed 60 FPS

    return () => clearInterval(loop);
  }, [gameOver]); // Only depends on gameOver, NOT playerX

  const handleGameOver = () => {
    setGameOver(true);
  };

  // Save score when game over triggers
  useEffect(() => {
    if (gameOver) {
      saveBestScore(score);
    }
  }, [gameOver]);

  const resetGame = () => {
    setBlocks([]);
    setScore(0);
    setGameOver(false);
    setPlayerX((screenWidth - PLAYER_WIDTH) / 2);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Text style={styles.score}>Score: {score}</Text>
      <Text style={styles.bestScore}>Best: {bestScore}</Text>

      <View style={[styles.player, { left: playerX, top: PLAYER_Y }]} />

      {blocks.map(block => (
        <View
          key={block.id}
          style={[styles.block, { left: block.x, top: block.y }]}
        />
      ))}

      {gameOver && (
        <View style={styles.overlay}>
          <Text style={styles.gameOverText}>GAME OVER</Text>
          <Text style={styles.finalScore}>Score: {score}</Text>
          <TouchableOpacity onPress={resetGame} style={styles.button}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#222",
  },
  score: {
    position: 'absolute',
    top: 50,
    left: 20,
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    zIndex: 1,
  },
  bestScore: {
    position: 'absolute',
    top: 50,
    right: 20,
    color: '#aaa',
    fontSize: 18,
    zIndex: 1,
  },
  player: {
    position: "absolute",
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    backgroundColor: "#00ff00",
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  block: {
    position: "absolute",
    width: BLOCK_SIZE,
    height: BLOCK_SIZE,
    backgroundColor: "#ff0000",
    borderRadius: 4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  gameOverText: {
    color: 'red',
    fontSize: 40,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  finalScore: {
    color: 'white',
    fontSize: 24,
    marginBottom: 30,
  },
  button: {
    backgroundColor: 'white',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
  },
});
