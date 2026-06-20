import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../utils/helpers';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'bash',
  title,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`rounded-xl overflow-hidden border border-gray-700 ${className}`}>
      {title && (
        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-800 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
            </div>
            <span className="text-xs text-gray-400 ml-1">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 uppercase tracking-wider">{language}</span>
            <button
              onClick={handleCopy}
              className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      )}
      {!title && (
        <div className="flex justify-end px-3 py-1.5 bg-gray-800 border-b border-gray-700">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>
      )}
      <div className="bg-gray-900 overflow-x-auto">
        <pre className="p-4 text-sm text-gray-300 font-mono leading-relaxed whitespace-pre">
          {code}
        </pre>
      </div>
    </div>
  );
};

// Inline key display component
interface ApiKeyDisplayProps {
  keyValue: string;
  label?: string;
  revealed?: boolean;
}

export const ApiKeyDisplay: React.FC<ApiKeyDisplayProps> = ({
  keyValue,
  label,
  revealed = false,
}) => {
  const [isRevealed, setIsRevealed] = useState(revealed);
  const [copied, setCopied] = useState(false);

  const displayValue = isRevealed
    ? keyValue
    : `${keyValue.substring(0, 12)}${'•'.repeat(16)}${keyValue.slice(-4)}`;

  const handleCopy = async () => {
    await copyToClipboard(keyValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>}
      <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-700">
        <code className="text-xs font-mono text-gray-700 dark:text-gray-300 flex-1 truncate">
          {displayValue}
        </code>
        <button
          onClick={() => setIsRevealed(!isRevealed)}
          className="text-xs text-violet-600 dark:text-violet-400 hover:underline flex-shrink-0"
        >
          {isRevealed ? 'Hide' : 'Reveal'}
        </button>
        <button
          onClick={handleCopy}
          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors flex-shrink-0"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};
