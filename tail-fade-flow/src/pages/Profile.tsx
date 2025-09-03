import React, { useEffect, useState } from "react";
import BottomNav from "@/components/BottomNav";
import { useNavigate, useParams } from "react-router-dom";
import UserHeader from "@/components/profile/UserHeader";
import PendingBetsSection from "@/components/profile/PendingBetsSection";
import PerformanceSection from "@/components/profile/PerformanceSection";
import BiggestWinsSection from "@/components/profile/BiggestWinsSection";
import ProfileIcon from "@/components/common/ProfileIcon";
import { staticUrl } from "@/config/axios";
import axios from "axios";
// Mock data


const ProfilePage = () => {
  const { id } = useParams<{ id: string }>();

  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1M');
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>({ chartData: [], performanceByTimeframe: [], tailingFadingWins: [] });
  useEffect(() => {
    axios.get(id?`/dashboard/profile/${id}`:"/dashboard/profile")
      .then((res) => {
        setUserProfile(res.data)
      })
      .catch((err) => {
        console.log(err)
      })
  }, [])
  return (
    <div className="bg-black min-h-screen pb-20">
      <div className="max-w-md mx-auto w-full px-2">
        <div className="flex justify-between items-center pt-2 mb-4">
          <img
            src={staticUrl + "/lovable-uploads/7b63dfa5-820d-4bd0-82f2-9e01001a0364.png"}
            alt="NoShot logo"
            className="h-40 cursor-pointer"
            onClick={() => navigate("/dashboard")}
          />
          <ProfileIcon />
        </div>

        <UserHeader
          username={userProfile.username}
          rank={userProfile.rank}
          rankChange={userProfile.rankChange}
        />

        <PerformanceSection
          winRate={userProfile.winRate}
          roi={userProfile.roi}
          profit={userProfile.profit}
          chartData={userProfile.chartData}
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          performanceByTimeframe={userProfile.performanceByTimeframe}
        />

        <PendingBetsSection />

        <BiggestWinsSection wins={userProfile.tailingFadingWins} />
      </div>
      <BottomNav />
    </div>
  );
};

export default ProfilePage;
