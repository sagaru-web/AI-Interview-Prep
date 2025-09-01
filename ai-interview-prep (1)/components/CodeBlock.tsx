import React, { useState } from 'react';
import { ClipboardIcon, ClipboardCheckIcon } from './Icons';

const CodeBlock: React.FC<{ code: string; language: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-slate-900 rounded-lg overflow-hidden shadow-lg font-mono border border-slate-700">
      <div className="flex justify-between items-center px-4 py-2 bg-slate-800">
        <span className="text-xs font-semibold text-slate-400 uppercase">{language}</span>
        <button
          onClick={handleCopy}
          className="text-slate-400 hover:text-white transition-colors duration-200 focus:outline-none"
          aria-label="Copy code to clipboard"
        >
          {copied ? 
            <span className="flex items-center gap-1 text-emerald-400">
                <ClipboardCheckIcon className="w-4 h-4"/> 
                Copied!
            </span>
            : 
            <ClipboardIcon className="w-4 h-4"/>
          }
        </button>
      </div>
      <pre className="p-4 text-sm text-slate-50 overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;