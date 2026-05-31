import React, { useState } from 'react';
import type { PDFConfig } from '../types';
import { 
  FileText, 
  Type, 
  Layout, 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Maximize2, 
  Table, 
  Code,
  Sliders
} from 'lucide-react';

interface CustomizerProps {
  config: PDFConfig;
  onChange: (newConfig: PDFConfig) => void;
}

type AccordionSection = 'page' | 'style' | 'formatting' | 'headerFooter' | 'cover';

export const Customizer: React.FC<CustomizerProps> = ({ config, onChange }) => {
  const [openSection, setOpenSection] = useState<AccordionSection>('page');

  const toggleSection = (section: AccordionSection) => {
    setOpenSection(openSection === section ? 'page' : section);
  };

  const updateConfig = (key: keyof PDFConfig, value: any) => {
    onChange({
      ...config,
      [key]: value,
    });
  };

  const updateCoverConfig = (key: string, value: any) => {
    onChange({
      ...config,
      coverPage: {
        ...config.coverPage,
        [key]: value,
      },
    });
  };

  return (
    <div className="customizer-panel">
      <div className="panel-header">
        <Layout size={20} className="header-icon" />
        <h2>PDF Settings</h2>
      </div>

      <div className="panel-scroll-area">
        {/* SECTION 1: PAGE SETUP */}
        <div className={`accordion-item ${openSection === 'page' ? 'active' : ''}`}>
          <button className="accordion-trigger" onClick={() => toggleSection('page')}>
            <span className="trigger-title">
              <FileText size={18} />
              Page Setup
            </span>
            {openSection === 'page' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          
          {openSection === 'page' && (
            <div className="accordion-content">
              <div className="form-group">
                <label>Page Size</label>
                <select 
                  value={config.pageSize} 
                  onChange={(e) => updateConfig('pageSize', e.target.value)}
                >
                  <option value="A4">A4</option>
                  <option value="Letter">Letter</option>
                  <option value="Legal">Legal</option>
                  <option value="A3">A3</option>
                  <option value="A5">A5</option>
                </select>
              </div>

              <div className="form-group">
                <label>Orientation</label>
                <div className="radio-group">
                  <label className={`radio-btn ${config.orientation === 'portrait' ? 'checked' : ''}`}>
                    <input 
                      type="radio" 
                      name="orientation" 
                      value="portrait"
                      checked={config.orientation === 'portrait'}
                      onChange={() => updateConfig('orientation', 'portrait')}
                    />
                    Portrait
                  </label>
                  <label className={`radio-btn ${config.orientation === 'landscape' ? 'checked' : ''}`}>
                    <input 
                      type="radio" 
                      name="orientation" 
                      value="landscape"
                      checked={config.orientation === 'landscape'}
                      onChange={() => updateConfig('orientation', 'landscape')}
                    />
                    Landscape
                  </label>
                </div>
              </div>

              <div className="form-group-grid">
                <div className="form-group">
                  <label>Margin Top</label>
                  <input 
                    type="text" 
                    value={config.marginTop}
                    placeholder="e.g. 20mm"
                    onChange={(e) => updateConfig('marginTop', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Margin Bottom</label>
                  <input 
                    type="text" 
                    value={config.marginBottom}
                    placeholder="e.g. 20mm"
                    onChange={(e) => updateConfig('marginBottom', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Margin Left</label>
                  <input 
                    type="text" 
                    value={config.marginLeft}
                    placeholder="e.g. 20mm"
                    onChange={(e) => updateConfig('marginLeft', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Margin Right</label>
                  <input 
                    type="text" 
                    value={config.marginRight}
                    placeholder="e.g. 20mm"
                    onChange={(e) => updateConfig('marginRight', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: TYPOGRAPHY & THEME */}
        <div className={`accordion-item ${openSection === 'style' ? 'active' : ''}`}>
          <button className="accordion-trigger" onClick={() => toggleSection('style')}>
            <span className="trigger-title">
              <Type size={18} />
              Style & Fonts
            </span>
            {openSection === 'style' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {openSection === 'style' && (
            <div className="accordion-content">
              <div className="form-group">
                <label>Theme Template</label>
                <select 
                  value={config.theme} 
                  onChange={(e) => updateConfig('theme', e.target.value)}
                >
                  <option value="minimalist">Minimalist</option>
                  <option value="academic">Academic / Report</option>
                  <option value="modern">Modern Professional</option>
                  <option value="warm">Warm Sepia</option>
                  <option value="dark">Sleek Dark Mode</option>
                </select>
              </div>

              <div className="form-group">
                <label>Font Family</label>
                <select 
                  value={config.fontFamily} 
                  onChange={(e) => updateConfig('fontFamily', e.target.value)}
                >
                  <option value="Arial">Arial (Sans-serif)</option>
                  <option value="Inter">Inter (Modern Sans)</option>
                  <option value="Outfit">Outfit (Tech Sans)</option>
                  <option value="Roboto">Roboto (Standard Sans)</option>
                  <option value="Times New Roman">Times New Roman (Serif)</option>
                  <option value="Playfair Display">Playfair Display (Elegant Serif)</option>
                  <option value="Courier New">Courier New (Monospace)</option>
                </select>
              </div>

              <div className="form-group-grid">
                <div className="form-group">
                  <label>Font Size</label>
                  <select 
                    value={config.fontSize} 
                    onChange={(e) => updateConfig('fontSize', e.target.value)}
                  >
                    <option value="10pt">10pt</option>
                    <option value="11pt">11pt</option>
                    <option value="12pt">12pt</option>
                    <option value="14pt">14pt</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Line Spacing</label>
                  <select 
                    value={config.lineSpacing} 
                    onChange={(e) => updateConfig('lineSpacing', e.target.value)}
                  >
                    <option value="1.2">1.2</option>
                    <option value="1.5">1.5</option>
                    <option value="1.8">1.8</option>
                    <option value="2.0">2.0</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>
                  <span className="flex-align">
                    <Table size={14} style={{ marginRight: '6px' }} />
                    Table Style
                  </span>
                </label>
                <select 
                  value={config.tableStyle} 
                  onChange={(e) => updateConfig('tableStyle', e.target.value)}
                >
                  <option value="bordered">Full Bordered</option>
                  <option value="striped">Striped Rows</option>
                  <option value="minimal">Minimalist Horizontal</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  <span className="flex-align">
                    <Code size={14} style={{ marginRight: '6px' }} />
                    Code Block Theme
                  </span>
                </label>
                <select 
                  value={config.codeTheme} 
                  onChange={(e) => updateConfig('codeTheme', e.target.value)}
                >
                  <option value="github-light">GitHub Light</option>
                  <option value="github-dark">GitHub Dark</option>
                  <option value="monokai">Monokai</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: TYPOGRAPHY & HEADINGS */}
        <div className={`accordion-item ${openSection === 'formatting' ? 'active' : ''}`}>
          <button className="accordion-trigger" onClick={() => toggleSection('formatting')}>
            <span className="trigger-title">
              <Sliders size={18} />
              Headings & Layout
            </span>
            {openSection === 'formatting' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {openSection === 'formatting' && (
            <div className="accordion-content">
              <div className="form-group">
                <label>Heading Color</label>
                <div className="color-picker-wrapper">
                  <input 
                    type="color" 
                    value={config.headingColor}
                    onChange={(e) => updateConfig('headingColor', e.target.value)}
                  />
                  <input 
                    type="text" 
                    value={config.headingColor}
                    onChange={(e) => updateConfig('headingColor', e.target.value)}
                    className="color-text-input"
                    placeholder="#1e3a8a"
                    maxLength={7}
                  />
                </div>
              </div>

              <div className="form-group-grid">
                <div className="form-group">
                  <label>Heading 1 Size</label>
                  <select 
                    value={config.headingSize} 
                    onChange={(e) => updateConfig('headingSize', e.target.value)}
                  >
                    <option value="18pt">18pt</option>
                    <option value="20pt">20pt</option>
                    <option value="22pt">22pt</option>
                    <option value="24pt">24pt</option>
                    <option value="28pt">28pt</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Heading Weight</label>
                  <select 
                    value={config.headingWeight} 
                    onChange={(e) => updateConfig('headingWeight', e.target.value)}
                  >
                    <option value="normal">Normal</option>
                    <option value="medium">Medium</option>
                    <option value="semibold">Semibold</option>
                    <option value="bold">Bold</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Heading Alignment</label>
                <div className="radio-group" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  {['left', 'center', 'right'].map((align) => (
                    <label key={align} className={`radio-btn ${config.headingAlign === align ? 'checked' : ''}`}>
                      <input 
                        type="radio" 
                        name="headingAlign" 
                        value={align}
                        checked={config.headingAlign === align}
                        onChange={() => updateConfig('headingAlign', align)}
                      />
                      {align.charAt(0).toUpperCase() + align.slice(1)}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Body Text Alignment</label>
                <div className="radio-group" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  {['left', 'justify', 'center'].map((align) => (
                    <label key={align} className={`radio-btn ${config.bodyAlign === align ? 'checked' : ''}`}>
                      <input 
                        type="radio" 
                        name="bodyAlign" 
                        value={align}
                        checked={config.bodyAlign === align}
                        onChange={() => updateConfig('bodyAlign', align)}
                      />
                      {align.charAt(0).toUpperCase() + align.slice(1)}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group checkbox-group">
                <input 
                  type="checkbox" 
                  id="showHeadingBorders"
                  checked={config.showHeadingBorders}
                  onChange={(e) => updateConfig('showHeadingBorders', e.target.checked)}
                />
                <label htmlFor="showHeadingBorders" className="checkbox-label">
                  Show H1 Bottom Border
                </label>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: HEADERS & FOOTERS */}
        <div className={`accordion-item ${openSection === 'headerFooter' ? 'active' : ''}`}>
          <button className="accordion-trigger" onClick={() => toggleSection('headerFooter')}>
            <span className="trigger-title">
              <Maximize2 size={18} style={{ transform: 'rotate(45deg)' }} />
              Headers & Footers
            </span>
            {openSection === 'headerFooter' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {openSection === 'headerFooter' && (
            <div className="accordion-content">
              <div className="form-group checkbox-group">
                <input 
                  type="checkbox" 
                  id="displayHeaderFooter"
                  checked={config.displayHeaderFooter}
                  onChange={(e) => updateConfig('displayHeaderFooter', e.target.checked)}
                />
                <label htmlFor="displayHeaderFooter" className="checkbox-label">
                  Enable Headers and Footers
                </label>
              </div>

              {config.displayHeaderFooter && (
                <>
                  <div className="form-group">
                    <label>Header Text</label>
                    <input 
                      type="text" 
                      value={config.headerText}
                      placeholder="e.g. My Project Document"
                      onChange={(e) => updateConfig('headerText', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Footer Text</label>
                    <input 
                      type="text" 
                      value={config.footerText}
                      placeholder="e.g. Confidential Report"
                      onChange={(e) => updateConfig('footerText', e.target.value)}
                    />
                    <small className="help-text">Page numbers are added automatically.</small>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* SECTION 4: COVER PAGE OPTIONS */}
        <div className={`accordion-item ${openSection === 'cover' ? 'active' : ''}`}>
          <button className="accordion-trigger" onClick={() => toggleSection('cover')}>
            <span className="trigger-title">
              <BookOpen size={18} />
              Cover Page
            </span>
            {openSection === 'cover' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {openSection === 'cover' && (
            <div className="accordion-content">
              <div className="form-group checkbox-group">
                <input 
                  type="checkbox" 
                  id="coverPageEnabled"
                  checked={config.coverPage.enabled}
                  onChange={(e) => updateCoverConfig('enabled', e.target.checked)}
                />
                <label htmlFor="coverPageEnabled" className="checkbox-label">
                  Add Cover Page
                </label>
              </div>

              {config.coverPage.enabled && (
                <>
                  <div className="form-group">
                    <label>Document Title</label>
                    <input 
                      type="text" 
                      value={config.coverPage.title}
                      placeholder="e.g. Q3 Technical Report"
                      onChange={(e) => updateCoverConfig('title', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Subtitle</label>
                    <input 
                      type="text" 
                      value={config.coverPage.subtitle}
                      placeholder="e.g. System Performance Review"
                      onChange={(e) => updateCoverConfig('subtitle', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Author / Organization</label>
                    <input 
                      type="text" 
                      value={config.coverPage.author}
                      placeholder="e.g. Engineering Team"
                      onChange={(e) => updateCoverConfig('author', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Date</label>
                    <input 
                      type="text" 
                      value={config.coverPage.date}
                      placeholder="e.g. May 2026"
                      onChange={(e) => updateCoverConfig('date', e.target.value)}
                    />
                  </div>

                  <div className="form-group-grid">
                    <div className="form-group">
                      <label>Accent Color</label>
                      <div className="color-picker-wrapper">
                        <input 
                          type="color" 
                          value={config.coverPage.accentColor}
                          onChange={(e) => updateCoverConfig('accentColor', e.target.value)}
                        />
                        <input 
                          type="text" 
                          value={config.coverPage.accentColor}
                          onChange={(e) => updateCoverConfig('accentColor', e.target.value)}
                          className="color-text-input"
                          placeholder="#3b82f6"
                          maxLength={7}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Background Color</label>
                      <div className="color-picker-wrapper">
                        <input 
                          type="color" 
                          value={config.coverPage.backgroundColor}
                          onChange={(e) => updateCoverConfig('backgroundColor', e.target.value)}
                        />
                        <input 
                          type="text" 
                          value={config.coverPage.backgroundColor}
                          onChange={(e) => updateCoverConfig('backgroundColor', e.target.value)}
                          className="color-text-input"
                          placeholder="#ffffff"
                          maxLength={7}
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
