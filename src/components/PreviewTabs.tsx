import React, { useMemo } from 'react';
import { marked } from 'marked';
import type { PDFConfig } from '../types';
import { Eye, FileSpreadsheet, RefreshCw, AlertCircle } from 'lucide-react';

interface PreviewTabsProps {
  markdown: string;
  config: PDFConfig;
  pdfUrl: string | null;
  isGenerating: boolean;
  onGeneratePdf: () => void;
  activeTab: 'live' | 'pdf';
  setActiveTab: (tab: 'live' | 'pdf') => void;
}

export const PreviewTabs: React.FC<PreviewTabsProps> = ({
  markdown,
  config,
  pdfUrl,
  isGenerating,
  onGeneratePdf,
  activeTab,
  setActiveTab,
}) => {
  // Setup marked options for safe rendering and clean layout
  const htmlContent = useMemo(() => {
    try {
      // Inline styling options are parsed by marked
      return marked.parse(markdown) as string;
    } catch (err) {
      console.error(err);
      return `<p style="color:red;">Error parsing markdown content.</p>`;
    }
  }, [markdown]);

  // Generate cover sheet style representation for the live HTML preview
  const liveCoverHtml = useMemo(() => {
    if (!config.coverPage.enabled) return '';
    
    const cover = config.coverPage;
    return `
      <div class="live-cover-sheet" style="background-color: ${cover.backgroundColor}; color: ${cover.accentColor};">
        <div class="live-cover-main">
          <h1 style="color: ${cover.accentColor}; font-size: 2.2em; border: none; padding: 0; margin-bottom: 8px;">${cover.title || 'Untitled Document'}</h1>
          ${cover.subtitle ? `<h2 style="color: ${cover.accentColor}; font-size: 1.2em; border: none; padding: 0; font-weight: normal; opacity: 0.8;">${cover.subtitle}</h2>` : ''}
        </div>
        <div class="live-cover-meta" style="border-top: 1px solid ${cover.accentColor}30;">
          ${cover.author ? `<p><strong>${cover.author}</strong></p>` : ''}
          ${cover.date ? `<p>${cover.date}</p>` : ''}
        </div>
      </div>
      <hr class="live-cover-separator" />
    `;
  }, [config.coverPage]);

  return (
    <div className="preview-panel">
      <div className="panel-header tab-header">
        <div className="tab-buttons">
          <button 
            className={`tab-btn ${activeTab === 'live' ? 'active' : ''}`}
            onClick={() => setActiveTab('live')}
          >
            <Eye size={16} />
            Live Preview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'pdf' ? 'active' : ''}`}
            onClick={() => setActiveTab('pdf')}
          >
            <FileSpreadsheet size={16} />
            PDF Output
          </button>
        </div>
        
        {activeTab === 'pdf' && (
          <button 
            className="btn-refresh" 
            onClick={onGeneratePdf}
            disabled={isGenerating}
            title="Recompile PDF"
          >
            <RefreshCw size={14} className={isGenerating ? 'spin' : ''} />
            <span>Update PDF</span>
          </button>
        )}
      </div>

      <div className="preview-container">
        {activeTab === 'live' ? (
          <div className={`html-preview-viewport theme-${config.theme}`}>
            <style dangerouslySetInnerHTML={{ __html: `
              .html-preview-viewport .markdown-body h1, 
              .html-preview-viewport .markdown-body h2, 
              .html-preview-viewport .markdown-body h3, 
              .html-preview-viewport .markdown-body h4, 
              .html-preview-viewport .markdown-body h5, 
              .html-preview-viewport .markdown-body h6 {
                text-align: ${config.headingAlign} !important;
                font-weight: ${config.headingWeight === 'normal' ? '400' : config.headingWeight === 'medium' ? '500' : config.headingWeight === 'semibold' ? '600' : '700'} !important;
                color: ${config.headingColor} !important;
              }
              .html-preview-viewport .markdown-body h1 {
                font-size: ${config.headingSize} !important;
                border-bottom-color: ${config.headingColor}40 !important;
                border-bottom-style: ${config.showHeadingBorders ? 'solid' : 'none !important'};
                border-bottom-width: ${config.showHeadingBorders ? '2px' : '0px !important'};
              }
              .html-preview-viewport .markdown-body p {
                text-align: ${config.bodyAlign} !important;
              }
            `}} />
            {config.coverPage.enabled && (
              <div 
                className="live-cover-wrapper"
                dangerouslySetInnerHTML={{ __html: liveCoverHtml }} 
              />
            )}
            <div 
              className={`markdown-body theme-${config.theme} spacing-${config.lineSpacing.replace('.', '_')}`}
              style={{ 
                fontFamily: config.fontFamily === 'Inter' ? '"Inter", sans-serif' : 
                            config.fontFamily === 'Outfit' ? '"Outfit", sans-serif' :
                            config.fontFamily === 'Roboto' ? '"Roboto", sans-serif' : 
                            config.fontFamily === 'Playfair Display' ? '"Playfair Display", serif' :
                            config.fontFamily === 'Times New Roman' ? '"Times New Roman", serif' :
                            config.fontFamily === 'Courier New' ? '"Courier New", monospace' : 'inherit',
                fontSize: config.fontSize === '10pt' ? '14px' :
                          config.fontSize === '11pt' ? '15px' :
                          config.fontSize === '12pt' ? '16px' : '18px'
              }}
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>
        ) : (
          <div className="pdf-preview-viewport">
            {isGenerating ? (
              <div className="preview-loading-state">
                <div className="spinner"></div>
                <h3>Compiling PDF Document</h3>
                <p>Puppeteer is rendering pages and building stylesheet layout...</p>
              </div>
            ) : pdfUrl ? (
              <iframe 
                src={`${pdfUrl}#toolbar=1&navpanes=0`} 
                title="PDF Print Preview" 
                className="pdf-iframe-preview"
              />
            ) : (
              <div className="preview-empty-state">
                <AlertCircle size={40} className="empty-icon" />
                <h3>No PDF compiled yet</h3>
                <p>Click "Update PDF" to call the Node.js backend and render a print layout representation.</p>
                <button className="btn-primary" onClick={onGeneratePdf}>
                  <RefreshCw size={14} style={{ marginRight: '6px' }} />
                  Compile Now
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
