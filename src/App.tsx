import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { EditorContainer } from './components/EditorContainer';
import { useFileSystem } from './hooks/useFileSystem';

function App() {
  const fs = useFileSystem();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Listen for theme toggle from native Desktop Menu
    // @ts-ignore
    if (window.electronAPI && window.electronAPI.onToggleTheme) {
      // @ts-ignore
      window.electronAPI.onToggleTheme(() => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
      });
    }
  }, []);

  useEffect(() => {
    // Apply theme to the document root so CSS picks it up
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app-container">
      <div className="main-content">
        <Sidebar
          files={fs.files}
          activeTabIndex={fs.activeTabIndex}
          onFileSelect={fs.setActiveTabIndex}
          onNewFile={fs.createNewFile}
          onOpenFile={fs.openFile}
        />
        <div className="content-area">
          <EditorContainer
            files={fs.files}
            activeTabIndex={fs.activeTabIndex}
            activeFile={fs.activeFile}
            onTabSelect={fs.setActiveTabIndex}
            onTabClose={fs.closeTab}
            onContentChange={fs.updateActiveFileContent}
            onSave={fs.saveFile}
            theme={theme}
          />
        </div>
      </div>
    </div>
  )
}

export default App;
