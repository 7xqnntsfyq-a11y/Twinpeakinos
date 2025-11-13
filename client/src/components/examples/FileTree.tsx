import FileTree from '../FileTree';
import { FileNode } from '../FileTreeItem';

const mockFiles: FileNode[] = [
  {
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
          { name: 'Input.tsx', type: 'file', size: 1800, path: 'src/components/Input.tsx' },
        ]
      },
      {
        name: 'utils',
        type: 'folder',
        path: 'src/utils',
        children: [
          { name: 'helpers.ts', type: 'file', size: 4096, path: 'src/utils/helpers.ts' },
        ]
      },
      { name: 'App.tsx', type: 'file', size: 5120, path: 'src/App.tsx' },
      { name: 'index.css', type: 'file', size: 1024, path: 'src/index.css' },
    ]
  },
  {
    name: 'README.md',
    type: 'file',
    size: 2500,
    path: 'README.md'
  }
];

export default function FileTreeExample() {
  const handleDownload = (path: string) => {
    console.log('Download:', path);
  };

  return <FileTree files={mockFiles} onDownload={handleDownload} />;
}
