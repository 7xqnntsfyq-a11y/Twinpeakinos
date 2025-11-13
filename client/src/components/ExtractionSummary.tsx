import { Card } from '@/components/ui/card';
import { FileText, Folder, HardDrive } from 'lucide-react';

interface ExtractionSummaryProps {
  totalFiles: number;
  totalFolders: number;
  totalSize: number;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export default function ExtractionSummary({ totalFiles, totalFolders, totalSize }: ExtractionSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4" data-testid="extraction-summary">
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10">
            <FileText className="w-5 h-5 text-primary" data-testid="icon-files" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Files</p>
            <p className="text-2xl font-semibold" data-testid="text-total-files">{totalFiles}</p>
          </div>
        </div>
      </Card>
      
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10">
            <Folder className="w-5 h-5 text-primary" data-testid="icon-folders" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Folders</p>
            <p className="text-2xl font-semibold" data-testid="text-total-folders">{totalFolders}</p>
          </div>
        </div>
      </Card>
      
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10">
            <HardDrive className="w-5 h-5 text-primary" data-testid="icon-size" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Size</p>
            <p className="text-2xl font-semibold" data-testid="text-total-size">{formatFileSize(totalSize)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
