import { useCallback, useState } from 'react';
import { CloudUpload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing?: boolean;
}

export default function UploadZone({ onFileSelect, isProcessing = false }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const zipFile = files.find(file => file.name.endsWith('.zip'));
    
    if (zipFile) {
      onFileSelect(zipFile);
    }
  }, [onFileSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      onFileSelect(files[0]);
    }
  }, [onFileSelect]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-col items-center justify-center min-h-48 md:min-h-64 border-2 border-dashed rounded-xl transition-all duration-200",
        isDragging && "scale-105 border-primary bg-accent",
        isProcessing && "opacity-50 pointer-events-none",
        !isDragging && !isProcessing && "hover-elevate cursor-pointer"
      )}
      data-testid="upload-zone"
    >
      <input
        type="file"
        accept=".zip"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={isProcessing}
        data-testid="input-file-upload"
      />
      
      <CloudUpload className="w-16 h-16 mb-4 text-muted-foreground" />
      
      <p className="text-base font-medium text-foreground mb-2" data-testid="text-upload-title">
        Drag and drop ZIP file here
      </p>
      
      <p className="text-sm text-muted-foreground mb-4" data-testid="text-upload-subtitle">
        or click to browse
      </p>
      
      <p className="text-xs text-muted-foreground" data-testid="text-file-limit">
        Maximum file size: 50MB
      </p>
    </div>
  );
}
