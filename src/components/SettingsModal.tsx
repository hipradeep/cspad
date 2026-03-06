import React from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    autoCompleteEnabled: boolean;
    onToggleAutoComplete: (enabled: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen,
    onClose,
    autoCompleteEnabled,
    onToggleAutoComplete
}) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'var(--bg-dark)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                width: '400px',
                padding: '20px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                color: 'var(--text-primary)'
            }}>
                <h2 style={{ marginTop: 0, borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>Settings</h2>

                <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label htmlFor="autocomplete-toggle" style={{ cursor: 'pointer', fontSize: '15px' }}>
                        Enable Auto-Completion
                    </label>
                    <input
                        id="autocomplete-toggle"
                        type="checkbox"
                        checked={autoCompleteEnabled}
                        onChange={(e) => onToggleAutoComplete(e.target.checked)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                </div>

                <div style={{ marginTop: '30px', textAlign: 'right' }}>
                    <button
                        onClick={onClose}
                        style={{
                            backgroundColor: 'var(--accent)',
                            color: 'white',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
