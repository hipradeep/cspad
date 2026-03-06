import { useState } from 'react';

export interface FileState {
    name: string;
    path: string | undefined; // undefined means not saved yet
    content: string;
    isDirty: boolean; // True if there are unsaved changes
}

export function useFileSystem() {
    // Start with one unsigned "untitled" tab by default
    const [files, setFiles] = useState<FileState[]>([
        { name: 'untitled.txt', path: undefined, content: '// Start typing here...', isDirty: false }
    ]);
    const [activeTabIndex, setActiveTabIndex] = useState(0);

    const activeFile = files[activeTabIndex];

    const createNewFile = () => {
        const newFile: FileState = {
            name: `untitled-${files.length + 1}.txt`,
            path: undefined,
            content: '',
            isDirty: false
        };
        setFiles(prev => [...prev, newFile]);
        setActiveTabIndex(files.length); // Switch to the new tab
    };

    const updateActiveFileContent = (newContent: string) => {
        setFiles(prev => {
            const next = [...prev];
            next[activeTabIndex] = {
                ...next[activeTabIndex],
                content: newContent,
                isDirty: true
            };
            return next;
        });
    };

    const openFile = async () => {
        // @ts-ignore
        if (window.electronAPI) {
            // @ts-ignore
            const result = await window.electronAPI.openFile();
            if (result) {
                const newFile: FileState = {
                    name: result.name,
                    path: result.filePath,
                    content: result.content,
                    isDirty: false
                };
                // Add to tabs and set as active
                setFiles(prev => [...prev, newFile]);
                setActiveTabIndex(files.length);
            }
        } else {
            console.error("Electron API not found. Are you running in browser mode?");
        }
    };

    const saveFile = async () => {
        if (!activeFile) return;

        // @ts-ignore
        if (window.electronAPI) {
            try {
                // @ts-ignore
                const savedPath = await window.electronAPI.saveFile(activeFile.content, activeFile.path);
                if (savedPath) {
                    // Update state to reflect it's now saved
                    setFiles(prev => {
                        const next = [...prev];
                        next[activeTabIndex] = {
                            ...next[activeTabIndex],
                            path: savedPath,
                            // Extract name from path (rudimentary way for now)
                            name: savedPath.split('\\').pop()?.split('/').pop() || activeFile.name,
                            isDirty: false
                        };
                        return next;
                    });
                }
            } catch (err) {
                console.error("Failed to save", err);
            }
        }
    };

    const closeTab = (indexToClose: number) => {
        setFiles(prev => prev.filter((_, i) => i !== indexToClose));
        if (activeTabIndex >= indexToClose && activeTabIndex > 0) {
            setActiveTabIndex(activeTabIndex - 1);
        }
    };

    return {
        files,
        activeFile,
        activeTabIndex,
        setActiveTabIndex,
        createNewFile,
        updateActiveFileContent,
        openFile,
        saveFile,
        closeTab
    };
}
