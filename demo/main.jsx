import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import ParadataBuilder from '../src/index.js';

function Demo() {
    const [theme, setTheme] = useState('dark');

    return (
        <div
            className={`min-h-screen p-4 sm:p-8 transition-colors ${
                theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
            }`}
        >
            <div className="max-w-5xl mx-auto mb-4 flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    @micropasts/3d-model-paradata-builder
                </span>
                <button
                    type="button"
                    onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
            </div>

            <ParadataBuilder theme={theme} />
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <Demo />
    </React.StrictMode>
);