import FileTreeItem, { FileNode } from '../FileTreeItem';

const mockFileTree: FileNode = {
  name: 'src',
  type: 'folder',
  path: 'src',
  children: [
    {
      name: 'components',
      type: 'folder',
      path: 'src/components',
      children: [
        { name: 'Button.tsx', type: 'file', size: 2048, path: 'src/components/Button.tsx' },
        { name: 'Card.tsx', type: 'file', size: 3200, path: 'src/components/Card.tsx' },
      ]
    },
    { name: 'App.tsx', type: 'file', size: 5120, path: 'src/App.tsx' },
    { name: 'index.css', type: 'file', size: 1024, path: 'src/index.css' },
  ]
};

export default function FileTreeItemExample() {
  const handleDownload = (path: string) => {
    console.log('Download:', path);
  };

  return <FileTreeItem node={mockFileTree} level={0} onDownload={handleDownload} />;
}
