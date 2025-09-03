
import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useBetStore } from "@/utils/portfolio-state";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Star } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { getOppositeBet } from "@/utils/bet-conversion";
import axios from "axios";
import { useParams } from "react-router-dom";

const SPORTSBOOKS = {
  "hardrock": {
    name: "Hard Rock",
    appUrl: "https://hardrock.bet/"
  },
  "fanduel": {
    name: "FanDuel",
    appUrl: "https://sportsbook.fanduel.com/"
  },
  "draftkings": {
    name: "DraftKings",
    appUrl: "https://sportsbook.draftkings.com/"
  }
};
const Blur = () => {
  return (
    <>
      <span className="blur-sm">Subscribe Plan</span>
    </>
  );
};
const DEFAULT_SPORTSBOOK = "hardrock";

const PendingBetsList = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const [pendingBets, setPendingBets] = useState([]);
  useEffect(() => {
    axios.get("/dashboard/trends", { params: { fadeout: true, id: id } }).then(res => {
      setPendingBets(res.data)
    })
  }, [id])

  if (pendingBets.length === 0) {
    return (
      <div className="rounded-lg bg-black p-6 text-center border border-white/10">
        <p className="text-gray-400">No pending bets found</p>
      </div>
    );
  }

  const handleBetNow = (id: string, sportsbook = DEFAULT_SPORTSBOOK) => {
    // Open the sportsbook in a new tab
    window.open(SPORTSBOOKS[sportsbook as keyof typeof SPORTSBOOKS]?.appUrl || SPORTSBOOKS[DEFAULT_SPORTSBOOK].appUrl, '_blank');
  };

  // Create bets with fade confidence and sort by highest confidence
  const betsWithConfidence = pendingBets.map(bet => ({
    ...bet,
  })).sort((a, b) => b.fadeConfidence - a.fadeConfidence);

  // Determine which bets to show
  const betsToShow = showAll ? betsWithConfidence : betsWithConfidence.slice(0, 3);
  const hasMoreBets = pendingBets.length > 3;
  const getRandomOpposingTeam = (originalBet: string) => {
    // Extract sport-specific teams
    const nbaTeams = ['Lakers', 'Celtics', 'Warriors', 'Heat', 'Bucks', 'Nets', '76ers', 'Nuggets', 'Suns', 'Mavericks'];
    const mlbTeams = ['Yankees', 'Dodgers', 'Red Sox', 'Astros', 'Braves', 'Mets', 'Angels', 'Giants', 'Cubs', 'Cardinals'];
    const nflTeams = ['Chiefs', 'Eagles', 'Cowboys', 'Bills', '49ers', 'Packers', 'Steelers', 'Patriots', 'Rams', 'Bengals'];
    const nhlTeams = ['Bruins', 'Lightning', 'Avalanche', 'Oilers', 'Rangers', 'Capitals', 'Penguins', 'Kings', 'Flames', 'Stars'];

    // Determine sport based on team in the bet
    let teams = nbaTeams; // default

    if (nflTeams.some(team => originalBet.includes(team))) {
      teams = nflTeams;
    } else if (mlbTeams.some(team => originalBet.includes(team))) {
      teams = mlbTeams;
    } else if (nhlTeams.some(team => originalBet.includes(team))) {
      teams = nhlTeams;
    }

    // Find teams that aren't in the original bet
    const availableTeams = teams.filter(team => !originalBet.includes(team));

    // Return a random team from available teams
    return availableTeams[Math.floor(Math.random() * availableTeams.length)];
  };
  const getOppositeBet = (playBet: string, gameMatchup: string) => {
    const randomOpposingTeam = gameMatchup.includes("vs") ? gameMatchup.split("vs").find(v => !playBet.includes(v)) : getRandomOpposingTeam(playBet);
    let oppositeBet = "";
    if (playBet.includes('ML')) {
      oppositeBet = `${randomOpposingTeam} ML`;
    } else if (playBet.includes('-') || playBet.includes('+')) {
      oppositeBet = `${randomOpposingTeam} ML`;
    } else if (playBet.toLowerCase().includes('over')) {
      oppositeBet = `Under ${playBet.split(' ').pop()}`;
    } else if (playBet.toLowerCase().includes('under')) {
      oppositeBet = `Over ${playBet.split(' ').pop()}`;
    } else {
      oppositeBet = `${randomOpposingTeam} ML`;
    }

    return oppositeBet
  };
  return (
    <div className="space-y-4">
      {betsToShow.map((bet, index) => {
        return (
          <div key={bet.id}>
            <div
              className="bg-black rounded-xl p-3 border border-[#AEE3F5]/30 animate-glow-pulse space-y-2"
              style={{
                boxShadow: '0 0 15px rgba(174, 227, 245, 0.3)',
              }}
            >
              {/* Game header with solid icy blue underline */}
              <div className="text-center pb-1">
                <h3 className="text-base font-bold text-white relative inline-block">
                  {bet.title}
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#AEE3F5] opacity-90"></div>
                </h3>
              </div>

              {/* Fading description for own profile */}
              <div className="text-center">
                <p className="text-base font-bold">
                  <span className="text-white">Fading </span>
                  <span className="text-[#AEE3F5]">@{bet.name}'s</span>
                  <span className="text-white"> {bet.betDescription ? bet.betDescription : <Blur />}</span>
                </p>
              </div>

              {/* Divider line */}
              <div className="flex justify-center py-1">
                <div className="w-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#AEE3F5]/40 to-transparent"></div>
              </div>

              {/* Fade confidence */}
              <div className="text-center">
                <p className="text-base font-semibold text-gray-300">
                  Fade Confidence: <span className="text-[#AEE3F5] font-bold">{bet.fadeConfidence}%</span>
                </p>
              </div>

              {/* Your Bet section */}
              <div className="text-center">
                <p className="text-base font-semibold text-gray-300">
                  Your Bet: <span className="text-[#AEE3F5] font-bold">{bet.betDescription ? bet.fadeout : <Blur />}</span>
                </p>
              </div>

              {/* Fade button */}
              <div className="w-full pt-1">
                {bet.isPlaced ? (
                  <Button
                    variant="outline"
                    className="w-full bg-gray-700/50 border-gray-600 text-gray-400 py-2 rounded-xl cursor-not-allowed"
                    disabled
                  >
                    Bet Placed on {bet.sportsbook}
                  </Button>
                ) : (
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2 rounded-xl"
                    onClick={() => handleBetNow(bet.id)}
                    style={{
                      boxShadow: "0 0 20px rgba(108, 92, 231, 0.8), 0 0 40px rgba(108, 92, 231, 0.4)"
                    }}
                  >
                    Bet Now on {bet.sportsbook}
                  </Button>
                )}
              </div>
            </div>

            {/* Separator line between cards (not after the last one) */}
            {index < betsToShow.length - 1 && (
              <div className="flex justify-center py-2">
                <div className="w-3/4 h-0.5 bg-gradient-to-r from-transparent via-[#AEE3F5]/50 to-transparent"></div>
              </div>
            )}
          </div>
        );
      })}

      {/* View All / Show Less Button - More Prominent */}
      {hasMoreBets && (
        <div className="flex justify-center pt-6">
          <Button
            onClick={() => setShowAll(!showAll)}
            className="bg-[#AEE3F5] hover:bg-[#AEE3F5]/90 text-black font-bold py-3 px-8 text-lg rounded-xl shadow-lg"
            style={{
              boxShadow: "0 0 20px rgba(174, 227, 245, 0.6), 0 0 40px rgba(174, 227, 245, 0.3)"
            }}
          >
            {showAll ? `Show Top 3 Bets` : `View All ${pendingBets.length} Pending Bets`}
            {!showAll && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </div>
      )}
    </div>
  );
};

export default PendingBetsList;
