import { useState } from 'react';
import { mbtiQuestions, calculateMBTIType, type MBTIAnswer } from '@shared/mbti-test';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2 } from 'lucide-react';

interface MBTITestProps {
  onComplete: (mbtiType: string) => void;
  onSkip: () => void;
  onRetake?: () => void;
}

export function MBTITest({ onComplete, onSkip, onRetake }: MBTITestProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, MBTIAnswer>>({});
  const [showResults, setShowResults] = useState(false);
  const [result, setResult] = useState('');

  const handleRetake = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResult('');
    if (onRetake) {
      onRetake();
    }
  };

  const progress = (Object.keys(answers).length / mbtiQuestions.length) * 100;
  const question = mbtiQuestions[currentQuestion];

  const handleAnswer = (answer: MBTIAnswer) => {
    const newAnswers = { ...answers, [question.id]: answer };
    setAnswers(newAnswers);

    if (currentQuestion < mbtiQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      const mbtiType = calculateMBTIType(newAnswers);
      setResult(mbtiType);
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleFinish = () => {
    onComplete(result);
  };

  if (showResults) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="w-16 h-16 text-green-500" />
            </div>
            <CardTitle className="text-3xl">Your Personality Type</CardTitle>
            <CardDescription>Based on your responses, your MBTI type is:</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <Badge className="text-4xl px-8 py-4" data-testid="text-result-mbti">
                {result}
              </Badge>
            </div>
            <p className="text-center text-muted-foreground">
              Your AI assistant will now adapt its communication style to match your {result} personality type.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleFinish}
                className="flex-1"
                size="lg"
                data-testid="button-start-chat"
              >
                Start Chatting
              </Button>
              <Button
                onClick={handleRetake}
                variant="outline"
                size="lg"
                data-testid="button-retake-test"
              >
                Retake Test
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <CardTitle>MBTI Personality Test</CardTitle>
            <Badge variant="secondary" data-testid="text-question-count">
              Question {currentQuestion + 1} of {mbtiQuestions.length}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-test" />
          <CardDescription className="mt-4">
            Answer honestly to get the most accurate result
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-4" data-testid="text-question">
              {question.question}
            </h3>
            <div className="space-y-3">
              <Button
                onClick={() => handleAnswer('A')}
                variant="outline"
                className="w-full justify-start text-left h-auto py-4 px-6"
                data-testid="button-answer-a"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center mt-0.5">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                  </div>
                  <span>{question.optionA}</span>
                </div>
              </Button>
              <Button
                onClick={() => handleAnswer('B')}
                variant="outline"
                className="w-full justify-start text-left h-auto py-4 px-6"
                data-testid="button-answer-b"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center mt-0.5">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                  </div>
                  <span>{question.optionB}</span>
                </div>
              </Button>
            </div>
          </div>
          <div className="flex justify-between pt-4">
            <Button
              onClick={handlePrevious}
              variant="ghost"
              disabled={currentQuestion === 0}
              data-testid="button-previous"
            >
              Previous
            </Button>
            <Button
              onClick={onSkip}
              variant="ghost"
              data-testid="button-skip-test"
            >
              Skip Test
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
