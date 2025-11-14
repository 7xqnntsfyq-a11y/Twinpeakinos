import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, MessageSquare, Shield, Users, Sparkles, ArrowRight, LogIn } from 'lucide-react';

export default function Landing() {

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const features = [
    {
      icon: Brain,
      title: 'MBTI Personalization',
      description: 'AI responses tailored to your unique personality type for meaningful conversations',
      highlight: true,
    },
    {
      icon: MessageSquare,
      title: 'Unlimited Conversations',
      description: 'Engage in limitless chat sessions with AI that remembers your context and preferences',
    },
    {
      icon: Shield,
      title: 'Secure Authentication',
      description: 'Your data is protected with enterprise-grade security and privacy measures',
    },
  ];

  const additionalFeatures = [
    { icon: Sparkles, label: 'Philosophical Insights' },
    { icon: Users, label: 'Personality Research' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-blue-950/10 flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="max-w-6xl w-full space-y-12">
          {/* Header */}
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full blur opacity-30"></div>
                <Sparkles className="relative w-16 h-16 text-blue-400" />
              </div>
            </div>
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent" data-testid="text-landing-title">
              Twinpeakin_os
            </h1>
            <p className="text-2xl md:text-3xl text-blue-400/80 font-light" data-testid="text-landing-tagline">
              AI-powered chat with personality
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Experience conversations that adapt to your unique personality type. 
              Powered by MBTI psychology and advanced AI.
            </p>
          </div>

          {/* CTA Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleLogin}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-8 py-6 text-lg rounded-md shadow-lg shadow-blue-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-blue-500/30 hover:scale-105"
              data-testid="button-login"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Log in to get started
            </Button>
          </div>

          {/* Main Features */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className={`bg-black/40 backdrop-blur-sm border-blue-900/30 hover-elevate ${feature.highlight ? 'ring-1 ring-blue-500/30' : ''}`} 
                data-testid={`card-feature-${index}`}
              >
                <CardHeader>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-md bg-blue-500/10">
                      <feature.icon className="w-6 h-6 text-blue-400" />
                    </div>
                    <CardTitle className="text-lg text-blue-100">{feature.title}</CardTitle>
                  </div>
                  <CardDescription className="text-blue-200/60">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          {/* Additional Features */}
          <div className="flex flex-wrap justify-center gap-4">
            {additionalFeatures.map((feature, index) => (
              <Badge 
                key={index}
                variant="outline"
                className="px-4 py-2 border-blue-800/50 bg-black/20 text-blue-300"
                data-testid={`badge-feature-${index}`}
              >
                <feature.icon className="w-4 h-4 mr-2" />
                {feature.label}
              </Badge>
            ))}
          </div>

          {/* Trust Section */}
          <div className="text-center space-y-4 pt-8">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-blue-400" />
              <span>Secure authentication powered by Replit</span>
            </div>
            <p className="text-xs text-muted-foreground">
              © 2025 Connor Belanger. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
