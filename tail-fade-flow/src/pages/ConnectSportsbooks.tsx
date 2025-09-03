import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Shield, Fingerprint, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import SportsbookLoginModal from "@/components/sportsbooks/SportsbookLoginModal";
import { getAccounts, getContextId } from "@/services/sharpSportsService";
import {
  startRegistration,
} from '@simplewebauthn/browser';
import axios from "axios";
import { staticUrl } from "@/config/axios";

// Initial sportsbooks - FanDuel and Hard Rock with proper logos
const sportsbooks = [
  {
    id: "BRGN_BVPJmtXoQYq46s3Evy91w",
    name: "FanDuel",
    icon: staticUrl + "/lovable-uploads/6a8039d3-27ef-4e09-814e-f56252fcfba9.png",
    connected: false,
  },
  {
    id: "BRGN_0a979f3d28654ed5a254ef01dd654f80",
    name: "Hard Rock Bet",
    icon: staticUrl + "/lovable-uploads/eacb5b66-1588-4e02-8b16-6e3b623501d3.png",
    connected: false,
  },
];

const ConnectSportsbooks = () => {
  const navigate = useNavigate();
  const [connectedSportsbooks, setConnectedSportsbooks] = useState<string[]>([]);
  const [selectedSportsbook, setSelectedSportsbook] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [faceIdEnabled, setFaceIdEnabled] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const handleConnect = async (sportsbookId: string) => {
    const contextId = await getContextId();
    const url = `https://ui.sharpsports.io/link/${contextId}/region/${sportsbookId}/login`
    window.location.href = url;
  };

  useEffect(() => {
    getAccounts().then((accounts) => {
      setConnectedSportsbooks(accounts);
      setWaiting(false);
    })
  }, [])

  const handleConnectionSuccess = (sportsbookId: string) => {
    setConnectedSportsbooks(prev => [...prev, sportsbookId]);
    setShowLoginModal(false);
    setSelectedSportsbook(null);
  };

  const handleContinue = () => {
    // Store Face ID preference before continuing
    localStorage.setItem('biometricEnabled', faceIdEnabled.toString());
    navigate('/onboarding');
  };

  const isConnected = (sportsbookId: string) => connectedSportsbooks.includes(sportsbookId);
  const canProceed = connectedSportsbooks.length > 0 && faceIdEnabled;
  const register = async () => {
    const resp = await axios.post('/auth/registerRequest');
    const options = await resp.data;
    const attResp = await startRegistration(options);
    await axios.post('/auth/registerResponse', attResp);
    setFaceIdEnabled(true)
  };
  return (
    <div className="bg-black min-h-screen">
      <div className="max-w-md mx-auto w-full px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Link Your Sportsbooks</h1>
          <p className="text-muted-foreground text-sm px-4">
            Security Promise
            Your credentials are encrypted and never stored. We use secure methods to read your confirmed bets — nothing else.
          </p>
        </div>

        <div className="space-y-3 mb-8">
          {sportsbooks.map((sportsbook) => (
            <Card key={sportsbook.id + "_" + sportsbook.name} className="p-4 bg-card border border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={sportsbook.icon}
                    alt={`${sportsbook.name} logo`}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <span className="font-medium text-white">{sportsbook.name}</span>
                </div>

                <div className="flex items-center gap-3">
                  {isConnected(sportsbook.id) ? (
                    <div className="flex items-center gap-2 text-green-400">
                      <Check className="h-4 w-4" />
                      <span className="text-sm font-medium">Connected</span>
                    </div>
                  ) : (
                    waiting ? <div className="flex items-center gap-2 text-gray-400">
                      <span className="text-sm font-medium">Waiting...</span>
                    </div> : <Button
                      onClick={() => handleConnect(sportsbook.id)}
                      className="bg-primary hover:bg-primary/90 text-white"
                      size="sm"
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="bg-card/50 border border-white/10 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3 mb-4">
            <Fingerprint className="h-5 w-5 text-[#AEE3F5] mt-0.5" />
            <div>
              <h3 className="font-medium text-white mb-1">Enable Face ID for Quick Access</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Log in instantly next time with Face ID. It's secure, private, and faster.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              register();
              // setFaceIdEnabled(!faceIdEnabled)
            }}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 ${!faceIdEnabled
              ? 'bg-[#AEE3F5] text-black hover:bg-[#AEE3F5]/90 shadow-[0_0_15px_rgba(174,227,245,0.4)]'
              : 'bg-gray-600/50 text-gray-400 cursor-default'
              }`}
          >
            {!faceIdEnabled ? 'Enable Face ID' : 'Face ID Enabled'}
          </button>
        </div>

        {!canProceed && (
          <Alert className="mb-6 border-orange-500/50 bg-orange-500/10">
            <AlertCircle className="h-4 w-4 text-orange-500" />
            <AlertDescription className="text-orange-200">
              Please connect at least one sportsbook and enable Face ID to continue.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!canProceed}
            className={`w-full transition-all duration-500 ${canProceed && faceIdEnabled
              ? 'bg-[#AEE3F5] hover:bg-[#AEE3F5]/90 text-black shadow-[0_0_30px_rgba(174,227,245,0.9)] animate-pulse brightness-150'
              : canProceed
                ? 'bg-[#AEE3F5] hover:bg-[#AEE3F5]/90 text-black'
                : 'bg-gray-600 cursor-not-allowed opacity-50'
              }`}
          >
            Continue
          </Button>
        </div>
      </div>

      <SportsbookLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        sportsbookId={selectedSportsbook}
        onSuccess={handleConnectionSuccess}
      />
    </div>
  );
};

export default ConnectSportsbooks;
