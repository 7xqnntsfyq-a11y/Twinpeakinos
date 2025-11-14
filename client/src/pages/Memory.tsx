import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { History, MessageSquare } from 'lucide-react';

export default function Memory() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <History className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold" data-testid="text-memory-title">Memory</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chat History</CardTitle>
          <CardDescription>Browse and restore previous conversations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Saved Conversations</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Your chat history will appear here. Start chatting to create your first conversation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
