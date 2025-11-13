import { useState } from 'react';
import UploadZone from '@/components/UploadZone';
import ProgressIndicator from '@/components/ProgressIndicator';
import ExtractionSummary from '@/components/ExtractionSummary';
import FileTree from '@/components/FileTree';
import { FileNode } from '@/components/FileTreeItem';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock data for demonstration - todo: remove mock functionality
const mockExtractedFiles: FileNode[] = [
  {
    name: 'project-files',
    type: 'folder',
    path: 'project-files',
    children: [
      {
        name: 'src',
        type: 'folder',
        path: 'project-files/src',
        children: [
          {
            name: 'components',
            type: 'folder',
            path: 'project-files/src/components',
            children: [
              { name: 'Header.tsx', type: 'file', size: 2048, path: 'project-files/src/components/Header.tsx' },
              { name: 'Footer.tsx', type: 'file', size: 1536, path: 'project-files/src/components/Footer.tsx' },
              { name: 'Sidebar.tsx', type: 'file', size: 3200, path: 'project-files/src/components/Sidebar.tsx' },
            ]
          },
          {
            name: 'pages',
            type: 'folder',
            path: 'project-files/src/pages',
            children: [
              { name: 'Home.tsx', type: 'file', size: 4096, path: 'project-files/src/pages/Home.tsx' },
              { name: 'About.tsx', type: 'file', size: 2500, path: 'project-files/src/pages/About.tsx' },
            ]
          },
          { name: 'App.tsx', type: 'file', size: 5120, path: 'project-files/src/App.tsx' },
          { name: 'index.tsx', type: 'file', size: 800, path: 'project-files/src/index.tsx' },
        ]
      },
      {
        name: 'public',
        type: 'folder',
        path: 'project-files/public',
        children: [
          { name: 'index.html', type: 'file', size: 1024, path: 'project-files/public/index.html' },
          { name: 'favicon.ico', type: 'file', size: 512, path: 'project-files/public/favicon.ico' },
        ]
      },
      { name: 'package.json', type: 'file', size: 2048, path: 'project-files/package.json' },
      { name: 'README.md', type: 'file', size: 3500, path: 'project-files/README.md' },
      { name: 'tsconfig.json', type: 'file', size: 1200, path: 'project-files/tsconfig.json' },
    ]
  }
];

function calculateStats(files: FileNode[]): { totalFiles: number; totalFolders: number; totalSize: number } {
  let totalFiles = 0;
  let totalFolders = 0;
  let totalSize = 0;

  function traverse(nodes: FileNode[]) {
    for (const node of nodes) {
      if (node.type === 'file') {
        totalFiles++;
        totalSize += node.size || 0;
      } else {
        totalFolders++;
        if (node.children) {
          traverse(node.children);
        }
      }
    }
  }

  traverse(files);
  return { totalFiles, totalFolders, totalSize };
}

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedFiles, setExtractedFiles] = useState<FileNode[]>([]);
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    console.log('File selected:', file.name);
    setSelectedFile(file);
    
    // Mock extraction process - todo: remove mock functionality
    setIsProcessing(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          setExtractedFiles(mockExtractedFiles);
          toast({
            title: "Extraction complete",
            description: `Successfully extracted ${file.name}`,
          });
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleDownload = (path: string) => {
    console.log('Download file:', path);
    toast({
      title: "Download started",
      description: `Downloading ${path}`,
    });
  };

  const handleDownloadAll = () => {
    console.log('Download all files');
    toast({
      title: "Download started",
      description: "Creating ZIP archive of all files...",
    });
  };

  const handleClear = () => {
    setSelectedFile(null);
    setExtractedFiles([]);
    setProgress(0);
    setIsProcessing(false);
  };

  const stats = extractedFiles.length > 0 ? calculateStats(extractedFiles) : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-semibold" data-testid="text-app-title">ZIP Extractor</h1>
          <p className="text-sm text-muted-foreground mt-1" data-testid="text-app-description">
            Upload and extract ZIP files with ease
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <UploadZone onFileSelect={handleFileSelect} isProcessing={isProcessing} />
          
          {selectedFile && isProcessing && (
            <div className="mt-6">
              <ProgressIndicator fileName={selectedFile.name} progress={progress} />
            </div>
          )}
        </div>

        {extractedFiles.length > 0 && stats && (
          <div className="space-y-6">
            <ExtractionSummary
              totalFiles={stats.totalFiles}
              totalFolders={stats.totalFolders}
              totalSize={stats.totalSize}
            />

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="text-xl font-semibold" data-testid="text-extracted-files-title">
                Extracted Files
              </h2>
              <div className="flex gap-3">
                <Button onClick={handleDownloadAll} data-testid="button-download-all">
                  <Download className="w-4 h-4 mr-2" />
                  Download All
                </Button>
                <Button variant="outline" onClick={handleClear} data-testid="button-clear">
                  <X className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              </div>
            </div>

            <FileTree files={extractedFiles} onDownload={handleDownload} />
          </div>
        )}

        {extractedFiles.length === 0 && !isProcessing && (
          <div className="flex flex-col items-center justify-center min-h-96 text-center">
            <CloudArrowUp className="w-16 h-16 text-muted-foreground mb-4" data-testid="icon-empty-state" />
            <h3 className="text-lg font-medium mb-2" data-testid="text-empty-state-title">
              No files extracted yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-md" data-testid="text-empty-state-description">
              Upload a ZIP file to get started. The files will be extracted and displayed here.
            </p>
          </div>
        )}
      </main>

      <footer className="mt-12 pt-6 border-t">
        <div className="max-w-6xl mx-auto px-6 pb-8">
          <h3 className="text-sm font-medium mb-3" data-testid="text-supported-formats-title">
            Supported Formats
          </h3>
          <p className="text-sm text-muted-foreground" data-testid="text-supported-formats">
            .zip files (up to 50MB)
          </p>
        </div>
      </footer>
    </div>
  );
}

function CloudArrowUp({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
      />
    </svg>
  );
}
