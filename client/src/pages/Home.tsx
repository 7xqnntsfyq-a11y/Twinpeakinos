import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Send, Bot, User as UserIcon, Sparkles, RotateCcw, Paperclip, X, FileIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mbtiTypes, type MBTIType, type ChatMessage } from '@shared/schema';
import { MBTITest } from '@/components/MBTITest';

interface DropboxFile {
  name: string;
  link: string;
  bytes: number;
  icon: string;
  id: string;
}

declare global {
  interface Window {
    Dropbox?: {
      choose: (options: {
        success: (files: DropboxFile[]) => void;
        cancel?: () => void;
        linkType?: 'preview' | 'direct';
        multiselect?: boolean;
        extensions?: string[];
        folderselect?: boolean;
      }) => void;
      createChooseButton: (options: {
        success: (files: DropboxFile[]) => void;
        cancel?: () => void;
        linkType?: 'preview' | 'direct';
        multiselect?: boolean;
        extensions?: string[];
      }) => HTMLButtonElement;
    };
  }
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [mbtiType, setMbtiType] = useState<MBTIType | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [showTest, setShowTest] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<DropboxFile[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  useEffect(() => {
    const storedSessionId = localStorage.getItem('chatSessionId');
    const storedMbtiType = localStorage.getItem('chatMbtiType') as MBTIType | null;
    const hasCompletedTest = localStorage.getItem('hasCompletedMBTITest');
    
    if (storedSessionId) {
      setSessionId(storedSessionId);
      loadChatHistory(storedSessionId);
    }
    
    if (storedMbtiType && mbtiTypes.includes(storedMbtiType)) {
      setMbtiType(storedMbtiType);
    }
    
    if (!hasCompletedTest && !storedMbtiType) {
      setShowTest(true);
    }
  }, []);

  const loadChatHistory = async (sid: string) => {
    try {
      const response = await fetch(`/api/chat/history/${sid}`);
      if (response.ok) {
        const session = await response.json();
        setMessages(session.messages || []);
        if (session.mbtiType) {
          setMbtiType(session.mbtiType);
        }
      } else if (response.status === 404) {
        setSessionId(null);
        setMessages([]);
        localStorage.removeItem('chatSessionId');
        console.log('Session not found, cleared stale session');
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);
    setStreamingMessage('');

    const tempUserMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      sessionId: sessionId || '',
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...(sessionId && { sessionId }),
          message: userMessage,
          ...(mbtiType && { mbtiType }),
        }),
      });

      if (response.status === 404) {
        setSessionId(null);
        setMessages([]);
        localStorage.removeItem('chatSessionId');
        
        setInput(userMessage);
        setIsLoading(false);
        
        toast({
          title: 'Session Expired',
          description: 'Starting a new chat session. Please send your message again.',
        });
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let newSessionId = sessionId;
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));
            
            if (data.sessionId && !newSessionId) {
              newSessionId = data.sessionId;
              setSessionId(data.sessionId);
              localStorage.setItem('chatSessionId', data.sessionId);
            }

            if (data.content) {
              setStreamingMessage((prev) => prev + data.content);
            }

            if (data.done) {
              await loadChatHistory(newSessionId!);
              setStreamingMessage('');
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!sessionId) return;

    try {
      const response = await fetch(`/api/chat/history/${sessionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessages([]);
        setSessionId(null);
        setStreamingMessage('');
        localStorage.removeItem('chatSessionId');
        toast({
          title: 'Success',
          description: 'Chat history cleared',
        });
      }
    } catch (error) {
      console.error('Error clearing history:', error);
      toast({
        title: 'Error',
        description: 'Failed to clear history',
        variant: 'destructive',
      });
    }
  };

  const handleMbtiChange = (value: string) => {
    const newMbtiType = value as MBTIType;
    setMbtiType(newMbtiType);
    localStorage.setItem('chatMbtiType', newMbtiType);
    
    toast({
      title: 'Personality Updated',
      description: `AI will now adapt to ${newMbtiType} communication style`,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTestComplete = (result: string) => {
    const mbtiResult = result as MBTIType;
    setMbtiType(mbtiResult);
    setShowTest(false);
    localStorage.setItem('chatMbtiType', mbtiResult);
    localStorage.setItem('hasCompletedMBTITest', 'true');
    toast({
      title: 'Test Complete!',
      description: `Your personality type is ${mbtiResult}. The AI will now adapt to your communication style.`,
    });
  };

  const handleSkipTest = () => {
    setShowTest(false);
    localStorage.setItem('hasCompletedMBTITest', 'true');
  };

  const handleRetakeTest = () => {
    localStorage.removeItem('hasCompletedMBTITest');
    localStorage.removeItem('chatMbtiType');
    setMbtiType(undefined);
    setShowTest(true);
  };

  const handleFileAttachment = () => {
    if (!window.Dropbox) {
      toast({
        title: 'Dropbox Not Available',
        description: 'Please configure your Dropbox App Key to enable file uploads.',
        variant: 'destructive',
      });
      return;
    }

    window.Dropbox.choose({
      success: (files) => {
        setSelectedFiles(files);
        toast({
          title: 'Files Selected',
          description: `${files.length} file(s) selected from Dropbox`,
        });
      },
      cancel: () => {
        console.log('File selection cancelled');
      },
      linkType: 'direct',
      multiselect: true,
    });
  };

  const removeFile = (fileId: string) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  if (showTest) {
    return <MBTITest onComplete={handleTestComplete} onSkip={handleSkipTest} onRetake={handleRetakeTest} />;
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-app-title">
            <Sparkles className="w-6 h-6" />
            Twinpeakin_os
          </h1>
          <p className="text-sm text-black dark:text-muted-foreground mt-1" data-testid="text-app-description">
            by Connor Belanger
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={mbtiType} onValueChange={handleMbtiChange}>
            <SelectTrigger className="w-32 bg-black text-blue-400 border-blue-500" data-testid="select-mbti">
              <SelectValue placeholder="MBTI Type" />
            </SelectTrigger>
            <SelectContent className="bg-black border-blue-500">
              {mbtiTypes.map((type) => (
                <SelectItem key={type} value={type} className="text-blue-400 focus:bg-blue-900 focus:text-blue-200" data-testid={`select-mbti-${type}`}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRetakeTest}
            title="Retake MBTI Test"
            data-testid="button-retake-test-header"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="icon"
              onClick={handleClearHistory}
              data-testid="button-clear-history"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 max-w-4xl w-full mx-auto">
        <Card className="h-full flex flex-col bg-black">
          <ScrollArea className="flex-1 p-4 bg-black" style={{ height: 'calc(100vh - 280px)' }}>
            {messages.length === 0 && !streamingMessage && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Bot className="w-16 h-16 text-muted-foreground mb-4" data-testid="icon-empty-chat" />
                <h3 className="text-lg font-medium mb-2" data-testid="text-empty-chat-title">
                  Start a conversation
                </h3>
                <p className="text-sm text-muted-foreground max-w-md" data-testid="text-empty-chat-description">
                  {mbtiType
                    ? `Chat with an AI assistant adapted to ${mbtiType} personality type`
                    : 'Select your MBTI type for a personalized experience'}
                </p>
              </div>
            )}

            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  data-testid={`message-${message.role}-${message.id}`}
                >
                  {message.role === 'assistant' && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                        <Bot className="w-5 h-5 text-primary-foreground" />
                      </div>
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-md px-4 py-2 break-words bg-black`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words text-blue-400" data-testid={`text-message-content-${message.id}`}>
                      {message.content}
                    </p>
                  </div>
                  {message.role === 'user' && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-accent-foreground" />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {streamingMessage && (
                <div className="flex gap-3 justify-start" data-testid="message-streaming">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <Bot className="w-5 h-5 text-primary-foreground" />
                    </div>
                  </div>
                  <div className="max-w-[80%] rounded-md px-4 py-2 bg-black break-words">
                    <p className="text-sm whitespace-pre-wrap break-words text-blue-400" data-testid="text-streaming-content">
                      {streamingMessage}
                    </p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <CardContent className="p-4 border-t">
            <div className="flex gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={mbtiType ? `Message AI (adapted to ${mbtiType})...` : 'Message AI...'}
                className="resize-none"
                rows={2}
                disabled={isLoading}
                data-testid="input-message"
              />
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={isLoading}
                  onClick={handleFileAttachment}
                  data-testid="button-attach-file"
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  data-testid="button-send"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
            {selectedFiles.length > 0 && (
              <div className="mt-2 space-y-2">
                <p className="text-sm text-muted-foreground">Attached files:</p>
                {selectedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 p-2 bg-muted rounded-md"
                    data-testid={`attached-file-${file.id}`}
                  >
                    <FileIcon className="w-4 h-4 text-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.bytes / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 flex-shrink-0"
                      onClick={() => removeFile(file.id)}
                      data-testid={`button-remove-file-${file.id}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {mbtiType && (
              <div className="mt-2">
                <Badge variant="secondary" data-testid="badge-active-mbti">
                  Active: {mbtiType}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
