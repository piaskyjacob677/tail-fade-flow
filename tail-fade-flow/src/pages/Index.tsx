import React, { useRef, useEffect } from "react";
import BottomNav from "@/components/BottomNav";
import BetOfTheDay from "@/components/BetOfTheDay";
import LeaderboardCarousel from "@/components/LeaderboardCarousel";
import { useIsMobile } from "@/hooks/use-mobile";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import NotificationHandler from "@/components/dashboard/NotificationHandler";
import BadgeAnimationHandler from "@/components/dashboard/BadgeAnimationHandler";
import ProfileIcon from "@/components/common/ProfileIcon";
import { useCarouselRotation } from "@/hooks/useCarouselRotation";
import { usePortfolioStore } from "@/utils/portfolio-state";
import { useNavigate } from "react-router-dom";
import { staticUrl } from "@/config/axios";
import { Modal } from "antd";
import PricingModal from "./PricingModal";
import axios from "axios";

const Dashboard = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const portfolioButtonRef = useRef<HTMLButtonElement>(null);
  const { resetViewedState } = usePortfolioStore();
  const [isPricingModalOpen, setIsPricingModalOpen] = React.useState(false);

  // Set up carousel rotations with custom hook
  const {
    currentIndex: topCarouselIndex,
    handleCarouselChange: handleTopCarouselChange
  } = useCarouselRotation({
    itemsCount: 5,
    rotationInterval: 5000, // Updated to 5 seconds (5000ms)
    pauseDuration: 5000 // Keep pause duration at 5 seconds (5000ms)
  });

  const {
    currentIndex: bottomCarouselIndex,
    handleCarouselChange: handleBottomCarouselChange
  } = useCarouselRotation({
    itemsCount: 2, // Bottom carousel has 2 items
    rotationInterval: 5000, // Updated to 5 seconds (5000ms)
    pauseDuration: 5000 // Keep pause duration at 5 seconds (5000ms)
  });

  // Calculate target rect for the animation
  const getPortfolioRect = () => {
    if (portfolioButtonRef.current) {
      return portfolioButtonRef.current.getBoundingClientRect();
    }
    return null;
  };

  // For testing purposes - simulate a bet after component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      resetViewedState(); // Reset the viewed state to make the briefcase glow
    }, 1500);

    return () => clearTimeout(timer);
  }, [resetViewedState]);

  const handleLogoClick = () => {
    navigate("/dashboard");
  };
  useEffect(() => {
    axios.get("/sportsbook/requireRefresh").then(res => {
      const { cid } = res.data;
      if (cid) {
        if (window.confirm("Your account requires 2FA verification.")) navigate("/tfa/" + cid);
      }
    })
  }, [])
  return (
    <>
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

          <div className="w-full mb-4">
            <BetOfTheDay
              currentIndex={topCarouselIndex}
              onIndexChange={handleTopCarouselChange}
              setIsPricingModalOpen={setIsPricingModalOpen}
            />
          </div>

          <div className="w-full">
            <LeaderboardCarousel
              currentIndex={bottomCarouselIndex}
              onIndexChange={handleBottomCarouselChange}
            />
          </div>
        </div>

        <BadgeAnimationHandler />
        <NotificationHandler getPortfolioRect={getPortfolioRect} />
        <BottomNav />
      </div>
      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
      />
    </>
  );
};

export default Dashboard;
