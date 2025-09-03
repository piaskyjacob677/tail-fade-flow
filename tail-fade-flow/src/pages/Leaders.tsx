import React, { useMemo, useState, useEffect } from "react";
import BottomNav from "@/components/BottomNav";
import { useIsMobile } from "@/hooks/use-mobile";
import TabsContainer from "@/components/leaders/TabsContainer";
import ProfileIcon from "@/components/common/ProfileIcon";
import { useNavigate } from "react-router-dom";
import { staticUrl } from "@/config/axios";
import axios from "axios";

const Leaders = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  // Memoize the data to prevent unnecessary recalculations
  const [memoizedColdestBettors, setMemoizedColdestBettors] = useState<any>([]);
  useEffect(() => {
    axios.get("/dashboard/leaders")
      .then((res) => {
        setMemoizedColdestBettors(res.data.map((v: any) => ({
          id: v._id,
          name: v.username,
          profit: Math.round(v.units),
          winRate: Math.round(v.winRate * 100)
        })))
      })
  }, [])
  const handleLogoClick = () => {
    navigate("/dashboard");
  };

  // Memoize the entire component output for optimal performance
  return useMemo(() => (
    <div className="flex min-h-screen flex-col bg-background">
      <div className={`max-w-md mx-auto w-full px-2 ${isMobile ? "pb-24" : ""}`}>
        <div className="flex justify-between items-center pt-2 mb-4">
          <img
            src={staticUrl + "/lovable-uploads/7b63dfa5-820d-4bd0-82f2-9e01001a0364.png"}
            alt="NoShot logo"
            className="h-40 cursor-pointer"
            onClick={handleLogoClick}
          />
          <ProfileIcon />
        </div>

        <TabsContainer
          activeTab="cold"
          onTabChange={() => { }}
          showAll={false}
          setShowAll={() => { }}
          hottestBettors={[]}
          coldestBettors={memoizedColdestBettors}
        />
      </div>
      <BottomNav />
    </div>
  ), [isMobile, memoizedColdestBettors, handleLogoClick]);
};

export default Leaders;
