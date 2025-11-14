import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Settings as SettingsIcon, Download, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Settings() {
  const { toast } = useToast();
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleClearAllData = async () => {
    setIsClearing(true);
    try {
      const sessionId = localStorage.getItem('chatSessionId');
      
      // Clear chat history from server
      if (sessionId) {
        await fetch(`/api/chat/history/${sessionId}`, { method: 'DELETE' });
      }
      
      // Clear all local storage data
      localStorage.clear();
      
      toast({
        title: 'Data Cleared',
        description: 'All your data has been successfully cleared',
      });
      
      // Refresh the page to reset the app state
      setTimeout(() => {
        window.location.href = '/chat';
      }, 1000);
    } catch (error) {
      console.error('Error clearing data:', error);
      toast({
        title: 'Error',
        description: 'Failed to clear all data',
        variant: 'destructive',
      });
    } finally {
      setIsClearing(false);
      setShowClearDialog(false);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const sessionId = localStorage.getItem('chatSessionId');
      const exportData = {
        timestamp: new Date().toISOString(),
        mbtiType: localStorage.getItem('chatMbtiType'),
        hasCompletedTest: localStorage.getItem('hasCompletedMBTITest'),
        chatHistory: null as any
      };
      
      // Fetch chat history if available
      if (sessionId) {
        try {
          const response = await fetch(`/api/chat/history/${sessionId}`);
          if (response.ok) {
            const session = await response.json();
            exportData.chatHistory = session;
          }
        } catch (error) {
          console.error('Failed to fetch chat history for export:', error);
        }
      }
      
      // Create and download JSON file
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `twinpeakin_os_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: 'Export Successful',
        description: 'Your data has been downloaded as a JSON file',
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: 'Error',
        description: 'Failed to export your data',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <SettingsIcon className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold" data-testid="text-settings-title">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how Twinpeakin_os looks and feels</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="dark-mode">Dark Mode</Label>
            <Switch id="dark-mode" data-testid="switch-dark-mode" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chat Settings</CardTitle>
          <CardDescription>Configure your chat experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="save-history">Save Chat History</Label>
            <Switch id="save-history" defaultChecked data-testid="switch-save-history" />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="streaming">Enable Streaming Responses</Label>
            <Switch id="streaming" defaultChecked data-testid="switch-streaming" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacy</CardTitle>
          <CardDescription>Manage your data and privacy preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            variant="outline" 
            className="w-full" 
            data-testid="button-clear-data"
            onClick={() => setShowClearDialog(true)}
            disabled={isClearing}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isClearing ? 'Clearing...' : 'Clear All Data'}
          </Button>
          <Button 
            variant="outline" 
            className="w-full" 
            data-testid="button-export-data"
            onClick={handleExportData}
            disabled={isExporting}
          >
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Export My Data'}
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete all your chat history, MBTI test results, and local settings.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleClearAllData}
              className="bg-destructive hover:bg-destructive/90"
            >
              Clear All Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
