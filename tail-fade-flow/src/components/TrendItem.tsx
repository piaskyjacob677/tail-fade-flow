import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import TrendVisibilityWrapper from "./trend/TrendVisibilityWrapper";
import TrendItemContent from "./trend/TrendItemContent";
import TrendItemWithInlineChat from "./TrendItemWithInlineChat";
import { getOppositeBet } from "@/utils/bet-conversion";
import { showFadeNotification } from "@/utils/betting-notifications";
import { getMatchup, getBetLine, getSportStatline } from "@/utils/trend-helpers";
import axios from "axios";

type TrendItemProps = {
  id: string;
  name: string;
  betDescription: string;
  betType: string;
  reason: string;
  title: string;
  isTailRecommendation: boolean;
  recentBets: number[];
  unitPerformance: number;
  tailScore?: number;
  fadeConfidence?: number;
  fadeScore?: number;
  userCount?: number;
  categoryBets?: number[];
  categoryName?: string;
};

const TrendItem = ({
  id,
  name,
  title,
  betDescription,
  betType,
  reason,
  isTailRecommendation,
  recentBets,
  unitPerformance,
  tailScore = 75,
  fadeConfidence = 50,
  fadeScore = 80,
  userCount = 210,
  categoryBets,
  categoryName,
}: TrendItemProps) => {
  // Calculate win-loss record
  const wins = recentBets.filter(bet => bet === 1).length;
  const losses = recentBets.filter(bet => bet === 0).length;
  const score = isTailRecommendation ? tailScore : fadeScore;

  const matchup = {
    game: title,
    teams: title.split("vs"),
    sport: "NBA"
  };
  const betLine = betDescription;
  const sportStatline = getSportStatline(matchup.sport);

  // Get the opponent team for the bet conversion
  const opponentTeam = betDescription ? matchup.teams.find(team => !betLine.includes(team)) : "";
  const oppositeBet = betDescription ? getOppositeBet(betLine, opponentTeam) : "";

  // Handle bet button click
  const handleBetClick = () => {
    axios.post("/dashboard/fadeout", {
      trendId: id,
      oppositeBet: oppositeBet,
    })
      .then(res => {
        console.log("Bet button clicked for:", name, oppositeBet);
        showFadeNotification(name, oppositeBet);
      })
  };

  return (
    <TrendVisibilityWrapper>
      {(isVisible, isMostVisible) => (
        // <TrendItemWithInlineChat
        //   trendId={id}
        //   trendTitle={name}
        //   isMostVisible={isMostVisible}
        // >
        <Card
          className={cn(
            "rounded-lg bg-card shadow-md overflow-hidden min-h-[280px] flex flex-col transition-all duration-300 relative",
            isMostVisible ? "border-onetime-red" : "border-gray-500",
            !isMostVisible && "grayscale"
          )}
          style={isMostVisible ? {
            boxShadow: "0 0 10px rgba(239, 68, 68, 0.7)"
          } : undefined}
        >
          <TrendItemContent
            matchup={matchup}
            name={name}
            betLine={betLine}
            sportStatline={sportStatline}
            fadeConfidence={fadeConfidence}
            oppositeBet={oppositeBet}
            onBetClick={handleBetClick}
            isMostVisible={isMostVisible}
          />
        </Card>
        // </TrendItemWithInlineChat>
      )}
    </TrendVisibilityWrapper>
  );
};

export default TrendItem;
