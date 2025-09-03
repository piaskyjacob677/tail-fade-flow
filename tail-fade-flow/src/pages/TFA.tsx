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
import { useNavigate, useParams } from "react-router-dom";
import { staticUrl } from "@/config/axios";
import { Modal } from "antd";
import PricingModal from "./PricingModal";
import axios from "axios";
import { Button } from "@/components/ui/button";

const TFA = () => {
  const iframeRef = useRef<any>();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const portfolioButtonRef = useRef<HTMLButtonElement>(null);
  const { resetViewedState } = usePortfolioStore();
  const [isPricingModalOpen, setIsPricingModalOpen] = React.useState(false);
  const { cid } = useParams();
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
    const tfaIframe: any = document.querySelector("#tfaIframe");
    if (cid && tfaIframe) {
      tfaIframe.src = `https://ui.sharpsports.io/otp/${cid}`;
      tfaIframe.style.width = "100%";
      tfaIframe.style.height = "100vh";
      let i = 0;
      tfaIframe.addEventListener('load', () => {
        i++;
        if (i >= 2) navigate("/dashboard");
      });
    }
  }, [cid])
  return (
    <>
      <div className="flex min-h-screen flex-col bg-background">
        <div className={`max-w-md mx-auto w-full`} style={{ overflow: "hidden" }}>
          <Button onClick={() => {
            navigate("/dashboard");
          }} variant="outline" className="border-gray-600 text-white hover:bg-gray-800 hover:border-[#AEE3F5]" style={{ position: "absolute", top: "40vh", paddingLeft: "5px", borderRadius: "0 100% 100% 0", borderLeft: "none" }}>
            Back
          </Button>
          <iframe id="tfaIframe" />
        </div>
      </div>
    </>
  );
};

export default TFA;
