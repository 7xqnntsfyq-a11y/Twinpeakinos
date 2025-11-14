import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import NotFound from "@/pages/not-found";

function Router() {
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const accepted = localStorage.getItem('hasAcceptedTerms');
    setHasAcceptedTerms(accepted === 'true');
    setIsLoading(false);
  }, []);

  const handleAcceptTerms = () => {
    localStorage.setItem('hasAcceptedTerms', 'true');
    setHasAcceptedTerms(true);
  };

  if (isLoading) {
    return null;
  }

  if (!hasAcceptedTerms) {
    return <Landing onAccept={handleAcceptTerms} />;
  }

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
