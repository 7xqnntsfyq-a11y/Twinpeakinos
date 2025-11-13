import { Progress } from '@/components/ui/progress';

interface ProgressIndicatorProps {
  fileName: string;
  progress: number;
}

export default function ProgressIndicator({ fileName, progress }: ProgressIndicatorProps) {
  return (
    <div className="w-full space-y-2" data-testid="progress-container">
      <div className="flex items-center justify-between">
        <p className="text-base truncate flex-1 mr-4" data-testid="text-processing-file">
          {fileName}
        </p>
        <p className="text-sm font-medium" data-testid="text-progress-percentage">
          {progress}%
        </p>
      </div>
      <Progress value={progress} className="h-2" data-testid="progress-bar" />
    </div>
  );
}
