import React from 'react';
import { Folder, File, Plus } from 'lucide-react';
import type { FileState } from '../hooks/useFileSystem';

interface SidebarProps {
    files: FileState[];
    activeTabIndex: number;
    onFileSelect: (index: number) => void;
    onNewFile: () => void;
    onOpenFile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    files,
    activeTabIndex,
    onFileSelect,
    onNewFile,
    onOpenFile
}) => {
    return (
        <div style={{
            width: '250px',
            backgroundColor: 'var(--bg-darker)',
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
        }}>
            <div style={{
                padding: '15px',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span>Explorer</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <span title="New File" style={{ display: 'flex' }}>
                        <Plus size={14} onClick={onNewFile} style={{ cursor: 'pointer', color: 'var(--text-primary)' }} />
                    </span>
                    <span title="Open File" style={{ display: 'flex' }}>
                        <Folder size={14} onClick={onOpenFile} style={{ cursor: 'pointer', color: 'var(--text-primary)' }} />
                    </span>
                </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
                {files.map((file, idx) => (
                    <div
                        key={idx + file.name}
                        onClick={() => onFileSelect(idx)}
                        style={{
                            padding: '6px 15px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '13px',
                            cursor: 'pointer',
                            backgroundColor: activeTabIndex === idx ? 'var(--bg-light)' : 'transparent',
                            color: activeTabIndex === idx ? 'var(--accent)' : 'var(--text-secondary)'
                        }}>
                        <File size={16} />
                        {file.name} {file.isDirty ? '*' : ''}
                    </div>
                ))}
            </div>
        </div>
    );
};
