import ProgressIndicator from '../ProgressIndicator';

export default function ProgressIndicatorExample() {
  return (
    <ProgressIndicator 
      fileName="project-files.zip" 
      progress={65} 
    />
  );
}
