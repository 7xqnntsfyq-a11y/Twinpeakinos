import { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  size?: number;
  children?: FileNode[];
  path: string;
}

interface FileTreeItemProps {
  node: FileNode;
  level: number;
  onDownload?: (path: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export default function FileTreeItem({ node, level, onDownload }: FileTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggle = () => {
    if (node.type === 'folder') {
      setIsExpanded(!isExpanded);
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDownload?.(node.path);
  };

  return (
    <div data-testid={`file-tree-item-${node.name}`}>
      <div
        className={cn(
          "flex items-center gap-2 min-h-10 px-2 rounded-md hover-elevate cursor-pointer",
          node.type === 'folder' && "font-medium"
        )}
        style={{ paddingLeft: `${level * 1.5}rem` }}
        onClick={handleToggle}
        data-testid={`item-${node.type}-${node.name}`}
      >
        {node.type === 'folder' ? (
          <>
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 flex-shrink-0" data-testid="icon-chevron-down" />
            ) : (
              <ChevronRight className="w-4 h-4 flex-shrink-0" data-testid="icon-chevron-right" />
            )}
            {isExpanded ? (
              <FolderOpen className="w-5 h-5 flex-shrink-0 text-primary" data-testid="icon-folder-open" />
            ) : (
              <Folder className="w-5 h-5 flex-shrink-0 text-primary" data-testid="icon-folder" />
            )}
          </>
        ) : (
          <>
            <div className="w-4 h-4 flex-shrink-0" />
            <FileText className="w-5 h-5 flex-shrink-0 text-muted-foreground" data-testid="icon-file" />
          </>
        )}
        
        <span className="flex-1 truncate" data-testid="text-file-name">{node.name}</span>
        
        {node.type === 'file' && node.size !== undefined && (
          <span className="text-sm text-muted-foreground min-w-20 text-right" data-testid="text-file-size">
            {formatFileSize(node.size)}
          </span>
        )}
        
        {node.type === 'file' && (
          <Button
            size="icon"
            variant="ghost"
            onClick={handleDownload}
            className="flex-shrink-0"
            data-testid={`button-download-${node.name}`}
          >
            <Download className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      {node.type === 'folder' && isExpanded && node.children && (
        <div data-testid="folder-children">
          {node.children.map((child, index) => (
            <FileTreeItem
              key={`${child.path}-${index}`}
              node={child}
              level={level + 1}
              onDownload={onDownload}
            />
          ))}
        </div>
      )}
    </div>
  );
}
