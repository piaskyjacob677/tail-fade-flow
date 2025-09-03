
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { signin } from "@/services/authService";

export const useSignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
  
  // Get the redirect path from location state or default to dashboard
  const from = location.state?.from || '/dashboard';
  
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    
    setLoading(true);
    
    try {
      console.log("Attempting to sign in with:", { email });
      
      const data = await signin(email, password);
      
      // If authentication succeeds
      toast.success("Signed in successfully");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreateAccount = () => {
    navigate('/signup');
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };
  
  const closeBiometricPrompt = () => {
    setShowBiometricPrompt(false);
    // Redirect to dashboard when biometric prompt is closed
    console.log("Biometric prompt closed, redirecting to:", from);
    navigate(from);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    from,
    showBiometricPrompt,
    handleSignIn,
    handleCreateAccount,
    handleForgotPassword,
    closeBiometricPrompt
  };
};
