import { Card } from '@/components/ui/card';
import FileTreeItem, { FileNode } from './FileTreeItem';

interface FileTreeProps {
  files: FileNode[];
  onDownload?: (path: string) => void;
}

export default function FileTree({ files, onDownload }: FileTreeProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <Card className="p-4 max-h-[600px] overflow-y-auto" data-testid="file-tree-container">
      <div className="space-y-1">
        {files.map((file, index) => (
          <FileTreeItem
            key={`${file.path}-${index}`}
            node={file}
            level={0}
            onDownload={onDownload}
          />
        ))}
      </div>
    </Card>
  );
}
