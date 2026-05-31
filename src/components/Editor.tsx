import React, { useRef } from 'react';
import { 
  Bold, 
  Italic, 
  Heading1, 
  Heading2, 
  Quote, 
  Code, 
  Link, 
  Table, 
  Scissors,
  FileCode2
} from 'lucide-react';

interface EditorProps {
  value: string;
  onChange: (val: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ value, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertSyntax = (syntaxTemplate: string, placeholderText = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    const selectedText = text.substring(start, end) || placeholderText;
    
    // Replace the selection token $ with actual selection
    const replacement = syntaxTemplate.replace('$', selectedText);
    const newValue = text.substring(0, start) + replacement + text.substring(end);

    onChange(newValue);

    // Focus back and select inserted text
    setTimeout(() => {
      textarea.focus();
      const offset = syntaxTemplate.indexOf('$');
      if (offset !== -1) {
        textarea.setSelectionRange(start + offset, start + offset + selectedText.length);
      } else {
        textarea.setSelectionRange(start + replacement.length, start + replacement.length);
      }
    }, 50);
  };

  // Helper to count lines of markdown
  const lineCount = value.split('\n').length;
  const wordCount = value.trim() === '' ? 0 : value.trim().split(/\s+/).length;

  return (
    <div className="editor-panel">
      <div className="panel-header">
        <span className="flex-align">
          <FileCode2 size={20} className="header-icon" />
          <h2>Markdown Source</h2>
        </span>
        <div className="editor-stats">
          <span>{lineCount} lines</span>
          <span>{wordCount} words</span>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="editor-toolbar">
        <button 
          type="button" 
          title="Bold"
          onClick={() => insertSyntax('**$**', 'bold text')}
        >
          <Bold size={16} />
        </button>
        <button 
          type="button" 
          title="Italic"
          onClick={() => insertSyntax('*$*', 'italic text')}
        >
          <Italic size={16} />
        </button>
        <button 
          type="button" 
          title="Heading 1"
          onClick={() => insertSyntax('# $', 'Heading 1')}
        >
          <Heading1 size={16} />
        </button>
        <button 
          type="button" 
          title="Heading 2"
          onClick={() => insertSyntax('## $', 'Heading 2')}
        >
          <Heading2 size={16} />
        </button>
        <button 
          type="button" 
          title="Blockquote"
          onClick={() => insertSyntax('> $', 'Quote')}
        >
          <Quote size={16} />
        </button>
        <button 
          type="button" 
          title="Code Block"
          onClick={() => insertSyntax('```javascript\n$\n```', '// paste code here')}
        >
          <Code size={16} />
        </button>
        <button 
          type="button" 
          title="Link"
          onClick={() => insertSyntax('[$](https://example.com)', 'Link Text')}
        >
          <Link size={16} />
        </button>
        <button 
          type="button" 
          title="Table Template"
          onClick={() => insertSyntax('| Header 1 | Header 2 |\n| :--- | :--- |\n| $ | Cell |\n', 'Cell')}
        >
          <Table size={16} />
        </button>
        <button 
          type="button" 
          title="Insert Page Break"
          onClick={() => insertSyntax('\n<div class="page-break"></div>\n', '')}
          className="btn-accent-tb"
        >
          <Scissors size={14} style={{ marginRight: '4px' }} />
          <span>Page Break</span>
        </button>
      </div>

      <div className="editor-textarea-wrapper">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Start writing markdown content here..."
          className="editor-textarea"
          spellCheck="false"
        />
      </div>
    </div>
  );
};
