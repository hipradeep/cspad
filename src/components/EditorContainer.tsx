import React, { useRef } from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import type { Monaco } from '@monaco-editor/react';
import type { FileState } from '../hooks/useFileSystem';

interface EditorContainerProps {
    files: FileState[];
    activeTabIndex: number;
    activeFile: FileState | undefined;
    onTabSelect: (index: number) => void;
    onTabClose: (index: number) => void;
    onContentChange: (content: string) => void;
    onSave: () => void;
    theme: 'light' | 'dark';
}

export const EditorContainer: React.FC<EditorContainerProps> = ({
    files,
    activeTabIndex,
    activeFile,
    onTabSelect,
    onTabClose,
    onContentChange,
    onSave,
    theme
}) => {
    const monaco = useMonaco();
    const editorRef = useRef<any>(null);

    const handleEditorDidMount = (editor: any, monaco: Monaco) => {
        editorRef.current = editor;

        // Customize the theme to match the 'wow' dark theme
        monaco.editor.defineTheme('csPadTheme', {
            base: 'vs-dark',
            inherit: true,
            rules: [],
            colors: {
                'editor.background': '#1e1e20',
                'editor.lineHighlightBackground': '#2c2c2e',
                'editorLineNumber.foreground': '#606065',
            }
        });
        monaco.editor.setTheme('csPadTheme');

        // Add Save Shortcut (Ctrl+S / Cmd+S)
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
            onSave();
        });
    };

    return (
        <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--bg-dark)'
        }}>
            {/* Tabs Area */}
            <div style={{
                height: '40px',
                display: 'flex',
                backgroundColor: 'var(--bg-darker)',
                borderBottom: '1px solid var(--border-color)',
                overflowX: 'auto',
                scrollbarWidth: 'none', // hide scrollbar for tabs
            }}>
                {files.map((file, idx) => (
                    <div
                        key={`tab-${idx}`}
                        onClick={() => onTabSelect(idx)}
                        style={{
                            padding: '0 20px',
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: activeTabIndex === idx ? 'var(--bg-dark)' : 'var(--bg-darker)',
                            borderTop: activeTabIndex === idx ? '2px solid var(--accent)' : '2px solid transparent',
                            borderRight: '1px solid var(--border-color)',
                            fontSize: '13px',
                            color: activeTabIndex === idx ? 'var(--text-primary)' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            minWidth: '120px',
                            justifyContent: 'space-between'
                        }}>
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {file.name} {file.isDirty ? '*' : ''}
                        </span>
                        <span
                            onClick={(e) => { e.stopPropagation(); onTabClose(idx); }}
                            style={{ marginLeft: '10px', fontSize: '16px', color: 'var(--text-secondary)' }}>
                            &times;
                        </span>
                    </div>
                ))}
            </div>

            {/* Editor Area */}
            <div style={{ flex: 1, position: 'relative', height: '100%', minHeight: 0 }}>
                {activeFile ? (
                    <Editor
                        height="100%"
                        language="javascript" // Will make dynamic later based on extension
                        path={activeFile.path || activeFile.name} // path prop helps Monaco maintain undo/redo history per file
                        value={activeFile.content}
                        onChange={(val) => onContentChange(val || '')}
                        theme={theme === 'light' ? 'vs-light' : 'csPadTheme'}
                        onMount={handleEditorDidMount}
                        options={{
                            minimap: { enabled: false }, // Turn off minimap to look cleaner by default
                            fontSize: 14,
                            fontFamily: 'var(--font-mono)',
                            smoothScrolling: true,
                            cursorBlinking: 'smooth',
                        }}
                    />
                ) : (
                    <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        Open a file or create a new one to start writing.
                    </div>
                )}
            </div>
        </div>
    );
};
