import type { PDFConfig } from '../types';

/**
 * Sends markdown content and customization parameters to the backend
 * and returns the generated PDF as a Blob.
 */
export async function generatePDF(markdown: string, config: PDFConfig): Promise<Blob> {
  const response = await fetch('http://localhost:3001/api/generate-pdf', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ markdown, config }),
  });

  if (!response.ok) {
    // Attempt to parse backend error payload
    let errorMessage = `Server error (Status ${response.status})`;
    try {
      const errData = await response.json();
      if (errData && errData.error) {
        errorMessage = errData.error;
      }
    } catch {
      // Fallback if not JSON
    }
    throw new Error(errorMessage);
  }

  return response.blob();
}

/**
 * Sends markdown content and customization parameters to the backend
 * and returns the generated DOCX (Word Document) as a Blob.
 */
export async function generateDOCX(markdown: string, config: PDFConfig): Promise<Blob> {
  const response = await fetch('http://localhost:3001/api/generate-docx', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ markdown, config }),
  });

  if (!response.ok) {
    let errorMessage = `Server error (Status ${response.status})`;
    try {
      const errData = await response.json();
      if (errData && errData.error) {
        errorMessage = errData.error;
      }
    } catch {
      // Fallback if not JSON
    }
    throw new Error(errorMessage);
  }

  return response.blob();
}
