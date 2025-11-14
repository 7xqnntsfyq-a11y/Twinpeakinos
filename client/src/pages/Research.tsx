import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, BookOpen } from 'lucide-react';

export default function Research() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Brain className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold" data-testid="text-research-title">MBTI Research</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personality Psychology</CardTitle>
          <CardDescription>Understanding the MBTI framework and research</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Research Library Coming Soon</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Access curated personality psychology research, MBTI type descriptions, and philosophical insights.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
