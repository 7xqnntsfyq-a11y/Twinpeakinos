import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Brain } from 'lucide-react';

export default function Profile() {
  const mbtiType = localStorage.getItem('chatMbtiType') || 'Not Set';

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <User className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold" data-testid="text-profile-title">Profile</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Personality Type</CardTitle>
          <CardDescription>Your MBTI profile and characteristics</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Brain className="w-6 h-6 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Current MBTI Type</p>
              <Badge variant="default" className="text-lg mt-1" data-testid="badge-profile-mbti">
                {mbtiType}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About Your Type</CardTitle>
          <CardDescription>Understanding your personality preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Your personality type influences how the AI adapts its communication style to better match your preferences.
            You can retake the MBTI test or manually change your type from the chat interface.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
