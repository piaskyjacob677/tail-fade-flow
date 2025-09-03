import React, { useState, useEffect } from "react";
import PublicGameItem from "./PublicGameItem";
import axios from "axios";
interface PublicGame {
  id: string;
  title: string;
  publicPercentage: number;
  totalBets: number;
  gameTime: string;
  betDescription: string;
  isLive: boolean;
  spread: string;
  sport: string;
  fadeZonePercentage?: number; // Add this to stabilize the percentage
}

// Mock data - in production this would come from your API
const mockPublicGames: PublicGame[] = [
  {
    id: "1",
    title: "Lakers vs Warriors",
    publicPercentage: 87,
    totalBets: 1247,
    gameTime: "2024-06-03T20:00:00Z",
    betDescription: "Lakers -5",
    isLive: false,
    spread: "-5",
    sport: "NBA",
    fadeZonePercentage: 78
  }
];

const PublicGamesList = () => {
  const [games, setGames] = useState<PublicGame[]>([]);

  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(()=>{
    axios.get("/dashboard/publicFade").then(res => {
      setGames(res.data)
    })
  },[])
  useEffect(() => {
    // Add a small delay to let the page settle before enabling effects
    const initTimer = setTimeout(() => {
      setIsInitialized(true);
    }, 100);

    // Simulate real-time updates every 30 seconds, but only after initialization
    const interval = setInterval(() => {
      if (isInitialized) {
        setGames(prevGames => {
          const updatedGames = prevGames.map(game => ({
            ...game,
            publicPercentage: Math.round(Math.max(70, Math.min(95, game.publicPercentage + (Math.random() - 0.5) * 2))), // Reduced volatility
            totalBets: game.totalBets + Math.floor(Math.random() * 10), // Reduced increment
            // Keep fadeZonePercentage stable during updates
            fadeZonePercentage: game.fadeZonePercentage || Math.round(Math.max(70, Math.min(95, 100 - game.publicPercentage + (Math.random() - 0.5) * 4)))
          }));
          return updatedGames.sort((a, b) => b.publicPercentage - a.publicPercentage);
        });
      }
    }, 30000);

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, [isInitialized]);

  return (
    <div className="space-y-3">
      {/* Games List */}
      <div className="space-y-3">
        {games.map((game, index) => (
          <PublicGameItem 
            key={game.id} 
            game={game} 
            rank={index + 1}
            isInitialized={isInitialized}
          />
        ))}
      </div>
      
      {/* Footer */}
      <div className="mt-6 p-4 bg-black rounded-lg border border-[#AEE3F5]/20">
        <div className="text-center">
          <div className="text-[#AEE3F5] font-bold text-sm mb-1">
            🔥 Fade Strategy Alert 🔥
          </div>
          <p className="text-sm text-white/70">
            <span className="text-red-400 font-bold">90%+</span> = Extreme Public • 
            <span className="text-orange-400 font-bold"> 80%+</span> = Heavy Public • 
            Updates every 30s
          </p>
        </div>
      </div>
    </div>
  );
};

export default PublicGamesList;
