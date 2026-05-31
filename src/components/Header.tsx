import React from 'react';
import { 
  FileDown, 
  RefreshCw, 
  RotateCcw, 
  Cpu, 
  Terminal,
  FileText 
} from 'lucide-react';

interface HeaderProps {
  onGeneratePdf: () => void;
  isGenerating: boolean;
  onDownloadPdf: () => void;
  hasPdf: boolean;
  onReset: () => void;
  onDownloadDocx: () => void;
  isGeneratingDocx: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onGeneratePdf,
  isGenerating,
  onDownloadPdf,
  hasPdf,
  onReset,
  onDownloadDocx,
  isGeneratingDocx,
}) => {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-logo">
          <Terminal size={18} className="logo-icon" />
        </div>
        <div className="brand-text">
          <h1>PDF Forge</h1>
          <span>Markdown-to-PDF Studio</span>
        </div>
      </div>

      <div className="header-status-badge">
        <span className="status-dot online"></span>
        <span className="status-text">
          <Cpu size={12} style={{ marginRight: '4px' }} />
          Puppeteer Engine Active
        </span>
      </div>

      <div className="header-actions">
        <button 
          className="btn-secondary" 
          onClick={onReset}
          disabled={isGenerating || isGeneratingDocx}
          title="Reset to sample Markdown template"
        >
          <RotateCcw size={15} />
          <span>Reset Starter</span>
        </button>

        <button 
          className="btn-secondary btn-accent-compile" 
          onClick={onGeneratePdf}
          disabled={isGenerating || isGeneratingDocx}
        >
          <RefreshCw size={15} className={isGenerating ? 'spin' : ''} />
          <span>{isGenerating ? 'Compiling...' : 'Compile PDF'}</span>
        </button>

        <button 
          className="btn-primary" 
          onClick={onDownloadPdf}
          disabled={!hasPdf || isGenerating || isGeneratingDocx}
        >
          <FileDown size={15} />
          <span>Download PDF</span>
        </button>

        <button 
          className="btn-word" 
          onClick={onDownloadDocx}
          disabled={isGenerating || isGeneratingDocx}
        >
          {isGeneratingDocx ? (
            <RefreshCw size={15} className="spin" />
          ) : (
            <FileText size={15} />
          )}
          <span>{isGeneratingDocx ? 'Compiling Word...' : 'Download Word'}</span>
        </button>
      </div>
    </header>
  );
};
