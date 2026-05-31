export interface CoverPageConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  author: string;
  date: string;
  accentColor: string;
  backgroundColor: string;
}

export interface PDFConfig {
  pageSize: 'A4' | 'Letter' | 'Legal' | 'A3' | 'A5';
  orientation: 'portrait' | 'landscape';
  marginTop: string;
  marginBottom: string;
  marginLeft: string;
  marginRight: string;
  lineSpacing: '1.2' | '1.5' | '1.8' | '2.0';
  fontFamily: 'Arial' | 'Times New Roman' | 'Courier New' | 'Inter' | 'Playfair Display' | 'Roboto' | 'Outfit';
  fontSize: '10pt' | '11pt' | '12pt' | '14pt';
  theme: 'minimalist' | 'academic' | 'modern' | 'warm' | 'dark';
  codeTheme: 'github-light' | 'github-dark' | 'monokai';
  tableStyle: 'bordered' | 'striped' | 'minimal';
  displayHeaderFooter: boolean;
  headerText: string;
  footerText: string;
  coverPage: CoverPageConfig;
  headingSize: '18pt' | '20pt' | '22pt' | '24pt' | '28pt';
  headingWeight: 'normal' | 'medium' | 'semibold' | 'bold';
  headingColor: string;
  headingAlign: 'left' | 'center' | 'right';
  bodyAlign: 'left' | 'justify' | 'center';
  showHeadingBorders: boolean;
}

export type PreviewTab = 'editor-markdown' | 'editor-split' | 'pdf';
