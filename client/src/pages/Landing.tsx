import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Brain, MessageSquare, Settings, History, Sparkles, Lock, Users } from 'lucide-react';

interface LandingProps {
  onAccept: () => void;
}

export default function Landing({ onAccept }: LandingProps) {
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const features = [
    {
      icon: Brain,
      title: 'MBTI Personality Assessment',
      description: 'Take our comprehensive 20-question test to discover your personality type',
    },
    {
      icon: MessageSquare,
      title: 'Adaptive AI Chat',
      description: 'Experience AI responses tailored to your unique MBTI personality profile',
    },
    {
      icon: Settings,
      title: 'Customize Your Experience',
      description: 'Personalize AI responses and conversation style to match your preferences',
    },
    {
      icon: History,
      title: 'Chat Memory',
      description: 'Save and revisit previous conversations for continued psychological insights',
    },
    {
      icon: Sparkles,
      title: 'Philosophical Insights',
      description: 'Explore deep psychological and philosophical perspectives based on research',
    },
    {
      icon: Users,
      title: 'MBTI Research',
      description: 'Access curated personality psychology research and type descriptions',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-5xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="w-12 h-12 text-primary" />
            <h1 className="text-5xl font-bold text-foreground" data-testid="text-landing-title">
              Twinpeakin_os
            </h1>
          </div>
          <p className="text-xl text-muted-foreground">by Connor Belanger</p>
          <p className="text-lg text-foreground max-w-2xl mx-auto">
            An AI-powered chat experience that adapts to your personality. Discover your MBTI type
            and engage in meaningful conversations tailored to how you think.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => (
            <Card key={index} className="hover-elevate" data-testid={`card-feature-${index}`}>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <feature.icon className="w-6 h-6 text-primary" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </div>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card className="border-primary/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Terms & Disclaimer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground space-y-2">
              <p>
                <strong className="text-foreground">Educational Purpose:</strong> This application
                is designed for entertainment and self-exploration. MBTI assessments and AI-generated
                responses are not substitutes for professional psychological advice.
              </p>
              <p>
                <strong className="text-foreground">Data Privacy:</strong> Your chat history and
                personality data are stored securely. We do not share your personal information with
                third parties.
              </p>
              <p>
                <strong className="text-foreground">AI Limitations:</strong> AI responses are
                generated based on personality patterns and may not always be accurate. Use your
                judgment when interpreting advice or insights.
              </p>
              <p>
                <strong className="text-foreground">Research Basis:</strong> MBTI insights are based
                on established personality psychology research, but personality assessment is complex
                and multifaceted.
              </p>
            </div>

            <div className="flex items-start gap-3 p-4 bg-muted rounded-md">
              <Checkbox
                id="terms"
                checked={acceptedTerms}
                onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                data-testid="checkbox-accept-terms"
              />
              <label
                htmlFor="terms"
                className="text-sm text-foreground leading-relaxed cursor-pointer"
              >
                I understand that this is an educational tool and not a replacement for professional
                psychological services. I agree to use this application responsibly and accept that
                AI-generated content should be considered as suggestions rather than definitive
                guidance.
              </label>
            </div>

            <Button
              onClick={onAccept}
              disabled={!acceptedTerms}
              size="lg"
              className="w-full"
              data-testid="button-enter-app"
            >
              Enter Twinpeakin_os
            </Button>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          © 2025 Connor Belanger. All rights reserved.
        </p>
      </div>
    </div>
  );
}
