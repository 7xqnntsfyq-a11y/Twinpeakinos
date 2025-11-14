import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Sparkles, Zap } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Pricing() {
  const [, setLocation] = useLocation();

  const handleUpgrade = () => {
    setLocation('/checkout');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="max-w-5xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-blue-400" data-testid="text-pricing-title">
            Choose Your Plan
          </h1>
          <p className="text-lg text-muted-foreground">
            Start with our free tier or upgrade for unlimited AI conversations
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-black border-blue-400/30" data-testid="card-free-plan">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-blue-400" />
                <CardTitle className="text-2xl text-blue-400">Free Tier</CardTitle>
              </div>
              <CardDescription className="text-lg font-semibold text-blue-300">
                $0 / forever
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">10 AI messages per day</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">MBTI personality test</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">Personality-adapted AI responses</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">Chat history saved</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">Access to MBTI research library</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setLocation('/chat')}
                data-testid="button-start-free"
              >
                Start Free
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-blue-950 border-blue-400 relative" data-testid="card-premium-plan">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </span>
            </div>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-blue-400" />
                <CardTitle className="text-2xl text-blue-400">Premium</CardTitle>
              </div>
              <CardDescription className="text-lg font-semibold text-blue-300">
                $9.99 / one-time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-200 font-semibold">Unlimited AI messages</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-200">All free tier features</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-200">No daily limits</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-200">Priority support</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-200">Lifetime access</span>
                </li>
              </ul>
              <Button 
                className="w-full bg-blue-500 hover:bg-blue-600"
                onClick={handleUpgrade}
                data-testid="button-upgrade-premium"
              >
                Upgrade to Premium
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Secure payment powered by Stripe. Your data is protected.
        </p>
      </div>
    </div>
  );
}
