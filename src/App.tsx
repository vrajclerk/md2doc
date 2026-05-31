import { useState, useEffect } from 'react';
import type { PDFConfig } from './types';
import { Header } from './components/Header';
import { Customizer } from './components/Customizer';
import { Editor } from './components/Editor';
import { PreviewTabs } from './components/PreviewTabs';
import { Toast } from './components/Toast';
import type { ToastType } from './components/Toast';
import { defaultMarkdown } from './utils/defaultContent';
import { generatePDF, generateDOCX } from './utils/api';
import confetti from 'canvas-confetti';

const defaultConfig: PDFConfig = {
  pageSize: 'A4',
  orientation: 'portrait',
  marginTop: '20mm',
  marginBottom: '20mm',
  marginLeft: '20mm',
  marginRight: '20mm',
  lineSpacing: '1.5',
  fontFamily: 'Inter',
  fontSize: '11pt',
  theme: 'modern',
  codeTheme: 'github-dark',
  tableStyle: 'striped',
  displayHeaderFooter: true,
  headerText: 'System Specifications & Report',
  footerText: 'PDF Forge Studio',
  coverPage: {
    enabled: true,
    title: 'Interactive Markdown-to-PDF Studio',
    subtitle: 'A Modern, Developer-Centric Document Generation Engine',
    author: 'Antigravity developer',
    date: 'May 2026',
    accentColor: '#3b82f6',
    backgroundColor: '#ffffff',
  },
  headingSize: '22pt',
  headingWeight: 'bold',
  headingColor: '#1e3a8a',
  headingAlign: 'left',
  bodyAlign: 'left',
  showHeadingBorders: true,
};

export default function App() {
  const [markdown, setMarkdown] = useState<string>(defaultMarkdown);
  const [config, setConfig] = useState<PDFConfig>(defaultConfig);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);
  const [activeTab, setActiveTab] = useState<'live' | 'pdf'>('live');
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // Clean up Object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type });
  };

  const handleGeneratePdf = async () => {
    setIsGenerating(true);
    showToast('Initiating compilation in Puppeteer...', 'info');

    try {
      const blob = await generatePDF(markdown, config);
      
      // Clean up previous URL if any
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }

      const url = URL.createObjectURL(blob);
      setPdfBlob(blob);
      setPdfUrl(url);
      setActiveTab('pdf');
      showToast('PDF compiled successfully!', 'success');
    } catch (error: any) {
      console.error(error);
      showToast(error.message || 'Failed to compile PDF. Check server connection.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!pdfBlob) {
      showToast('Please compile the PDF first.', 'error');
      return;
    }

    try {
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      
      // Derive a nice default filename from the cover page title
      const filename = config.coverPage.enabled && config.coverPage.title
        ? `${config.coverPage.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`
        : 'document.pdf';
        
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

      // Visual reward!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      showToast('Download started!', 'success');
    } catch (err: any) {
      showToast('Download failed: ' + err.message, 'error');
    }
  };

  const handleDownloadDocx = async () => {
    setIsGeneratingDocx(true);
    showToast('Compiling Word Document...', 'info');

    try {
      const blob = await generateDOCX(markdown, config);
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      
      const filename = config.coverPage.enabled && config.coverPage.title
        ? `${config.coverPage.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.docx`
        : 'document.docx';
        
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

      // Visual reward!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      showToast('Word Document downloaded successfully!', 'success');
    } catch (error: any) {
      console.error(error);
      showToast(error.message || 'Failed to generate Word Document.', 'error');
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all content and styles?')) {
      setMarkdown(defaultMarkdown);
      setConfig(defaultConfig);
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
      setPdfBlob(null);
      setPdfUrl(null);
      setActiveTab('live');
      showToast('Reset completed.', 'success');
    }
  };

  return (
    <div id="root">
      <Header 
        onGeneratePdf={handleGeneratePdf}
        isGenerating={isGenerating}
        onDownloadPdf={handleDownloadPdf}
        hasPdf={pdfBlob !== null}
        onReset={handleReset}
        onDownloadDocx={handleDownloadDocx}
        isGeneratingDocx={isGeneratingDocx}
      />
      
      <main className="main-workspace">
        <Customizer 
          config={config}
          onChange={setConfig}
        />
        
        <Editor 
          value={markdown}
          onChange={setMarkdown}
        />
        
        <PreviewTabs 
          markdown={markdown}
          config={config}
          pdfUrl={pdfUrl}
          isGenerating={isGenerating}
          onGeneratePdf={handleGeneratePdf}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </main>

      {toast && (
        <Toast 
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
