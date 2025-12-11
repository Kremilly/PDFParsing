import React, { useState } from 'react';
import { AppState, DocumentAnalysis, PDFDocumentData } from './types';
import { extractTextFromPDF } from './services/pdfService';
import { analyzeDocumentPages } from './services/geminiService';
import { FileUploader } from './components/FileUploader';
import { AnalysisResult } from './components/AnalysisResult';
import { Spinner } from './components/Spinner';
import { FileText, Sparkles, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [error, setError] = useState<string>('');
  const [progressMessage, setProgressMessage] = useState<string>('');

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setError('');
    setAppState(AppState.PARSING_PDF);
    setProgressMessage('Reading PDF structure...');

    try {
      // 1. Extract Text
      const { pages } = await extractTextFromPDF(selectedFile);
      
      if (pages.length === 0) {
        throw new Error("Could not extract any text from this PDF. It might be scanned images.");
      }

      setAppState(AppState.ANALYZING);
      setProgressMessage('Gemini is analyzing principal pages...');

      // 2. Analyze with Gemini
      const analysisResult = await analyzeDocumentPages(pages);
      setAnalysis(analysisResult);
      setAppState(AppState.READY);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while processing the file.");
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setFile(null);
    setAnalysis(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-primary-600 p-2 rounded-lg text-white">
            <FileText className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">PDF Insight</h1>
        </div>
        {appState === AppState.READY && (
           <button 
             onClick={resetApp}
             className="text-sm font-medium text-slate-500 hover:text-primary-600 transition-colors"
           >
             Analyze another file
           </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {appState === AppState.IDLE && (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="max-w-2xl text-center mb-10">
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Discover the <span className="text-primary-600">Principal Pages</span> of your PDF
              </h2>
              <p className="text-lg text-slate-600">
                Upload a document and let our AI instantly identify the most important sections, summaries, and key findings.
              </p>
            </div>
            <FileUploader 
              onFileSelect={handleFileSelect} 
              isProcessing={false} 
            />
          </div>
        )}

        {(appState === AppState.PARSING_PDF || appState === AppState.ANALYZING) && (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
             <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 max-w-md w-full text-center">
                <div className="relative w-20 h-20 mx-auto mb-6">
                   <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                   <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-primary-500 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Analyzing Document</h3>
                <p className="text-slate-500 mb-6">{progressMessage}</p>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className={`h-full bg-primary-500 transition-all duration-1000 ${appState === AppState.PARSING_PDF ? 'w-1/3' : 'w-2/3'}`}></div>
                </div>
             </div>
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
             <div className="bg-white p-8 rounded-2xl shadow-xl border border-red-100 max-w-md w-full text-center">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Processing Failed</h3>
                <p className="text-slate-500 mb-6">{error}</p>
                <button 
                    onClick={resetApp}
                    className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium"
                >
                    Try Again
                </button>
             </div>
          </div>
        )}

        {appState === AppState.READY && file && analysis && (
          <div className="absolute inset-0 p-6">
            <AnalysisResult analysis={analysis} file={file} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;