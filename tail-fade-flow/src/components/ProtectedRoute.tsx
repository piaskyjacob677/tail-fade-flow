
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

type ProtectedRouteProps = {
  children: React.ReactNode;
};

// Development mode flag to bypass authentication checks
const BYPASS_AUTH = false; // Disabled to enforce authentication

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuth();
  
  // If bypassing auth, render children immediately without any checks
  if (BYPASS_AUTH) {
    console.log("ProtectedRoute: Authentication bypassed for development");
    return <>{children}</>;
  }
  
  useEffect(() => {
    setIsVerifying(true);
    
    const checkAuth = async () => {
      try {
        console.log("ProtectedRoute: Checking authentication status");
        // First check if we have a session already
        const token = localStorage.getItem("token");
        console.log(token)
        if (!token) {
          navigate('/signin', { state: { from: location.pathname } });
        } else {
          console.log("ProtectedRoute: Valid session found");
        }
      } catch (error) {
        console.error('Error verifying auth:', error);
        navigate('/signin', { state: { from: location.pathname } });
      } finally {
        setIsVerifying(false);
      }
    };

    if (!loading) {
      if (!user) {
        console.log("ProtectedRoute: No user in context, checking session");
        checkAuth();
      } else {
        console.log("ProtectedRoute: User found in context", { id: user.id });
        setIsVerifying(false);
      }
    }
  }, [user, loading, navigate, location.pathname]);

  if (loading || isVerifying) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <p className="text-white/70">Verifying authentication...</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
