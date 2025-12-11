export interface PDFPage {
  pageNumber: number;
  text: string;
}

export interface PDFDocumentData {
  numPages: number;
  pages: PDFPage[];
  file: File;
}

export interface PrincipalPageAnalysis {
  pageNumber: number;
  title: string;
  summary: string;
  reason: string;
  score: number; // 1-10 relevance score
}

export interface DocumentAnalysis {
  summary: string;
  principalPages: PrincipalPageAnalysis[];
}

export enum AppState {
  IDLE = 'IDLE',
  PARSING_PDF = 'PARSING_PDF',
  ANALYZING = 'ANALYZING',
  READY = 'READY',
  ERROR = 'ERROR',
}

export interface RenderedPageCache {
  [pageNumber: number]: string; // Data URL
}