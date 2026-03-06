import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { EditorContainer } from './components/EditorContainer';
import { SettingsModal } from './components/SettingsModal';
import { useFileSystem } from './hooks/useFileSystem';

function App() {
  const fs = useFileSystem();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [autoCompleteEnabled, setAutoCompleteEnabled] = useState(true);

  useEffect(() => {
    // @ts-ignore
    const log = (msg) => window.electronAPI?.logToMain ? window.electronAPI.logToMain(msg) : console.log(msg);
    log("App mounted. Checking electronAPI for onOpenSettings...");

    // @ts-ignore
    if (window.electronAPI && window.electronAPI.onOpenSettings) {
      log("Binding onOpenSettings listener in App.tsx");
      // @ts-ignore
      window.electronAPI.onOpenSettings(() => {
        log("App.tsx received onOpenSettings execution! Opening modal.");
        setIsSettingsOpen(true);
      });
    } else {
      log("window.electronAPI.onOpenSettings is missing!");
    }
  }, []);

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
            autoCompleteEnabled={autoCompleteEnabled}
          />
        </div>
      </div>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        autoCompleteEnabled={autoCompleteEnabled}
        onToggleAutoComplete={setAutoCompleteEnabled}
      />
    </div>
  )
}

export default App;
