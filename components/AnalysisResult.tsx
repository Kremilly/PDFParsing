import React, { useEffect, useState } from 'react';
import { PrincipalPageAnalysis, DocumentAnalysis } from '../types';
import { renderPageToImage } from '../services/pdfService';
import { Spinner } from './Spinner';
import { ChevronRight, Maximize2, Sparkles, BookOpen } from 'lucide-react';

interface AnalysisResultProps {
  analysis: DocumentAnalysis;
  file: File;
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis, file }) => {
  const [selectedPage, setSelectedPage] = useState<PrincipalPageAnalysis>(analysis.principalPages[0]);
  const [pageImage, setPageImage] = useState<string | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  useEffect(() => {
    if (selectedPage) {
      loadPageImage(selectedPage.pageNumber);
    }
  }, [selectedPage, file]);

  const loadPageImage = async (pageNumber: number) => {
    setIsLoadingImage(true);
    try {
      const dataUrl = await renderPageToImage(file, pageNumber);
      setPageImage(dataUrl);
    } catch (error) {
      console.error("Failed to render page image", error);
    } finally {
      setIsLoadingImage(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white shadow-xl rounded-2xl border border-slate-200">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-white">
        <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
                <Sparkles className="w-5 h-5" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-800">Document Insights</h2>
                <p className="text-slate-500 text-sm mt-1 leading-relaxed max-w-3xl">
                {analysis.summary}
                </p>
            </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar List */}
        <div className="w-1/3 min-w-[320px] border-r border-slate-100 bg-slate-50 overflow-y-auto">
          <div className="p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                Principal Pages ({analysis.principalPages.length})
            </h3>
            {analysis.principalPages.map((page) => (
              <button
                key={page.pageNumber}
                onClick={() => setSelectedPage(page)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 border ${
                  selectedPage.pageNumber === page.pageNumber
                    ? 'bg-white border-primary-200 shadow-md ring-1 ring-primary-100'
                    : 'bg-white border-transparent hover:border-slate-200 hover:shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                      selectedPage.pageNumber === page.pageNumber ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    Page {page.pageNumber}
                  </span>
                  <div className="flex items-center gap-1">
                     <span className="text-xs font-medium text-slate-400">Score</span>
                     <span className="text-xs font-bold text-slate-700">{page.score}/10</span>
                  </div>
                </div>
                <h4 className={`font-semibold text-sm mb-1 ${
                     selectedPage.pageNumber === page.pageNumber ? 'text-primary-900' : 'text-slate-800'
                }`}>
                    {page.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {page.summary}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Main View */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-8 flex flex-col items-center">
            {selectedPage && (
                <div className="w-full max-w-4xl space-y-6">
                    
                    {/* Analysis Card */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">{selectedPage.title}</h3>
                        <p className="text-slate-600 leading-relaxed mb-4">{selectedPage.reason}</p>
                        <div className="flex items-center gap-2 text-sm text-primary-600 bg-primary-50 px-4 py-2 rounded-lg inline-flex">
                            <BookOpen className="w-4 h-4" />
                            <span className="font-medium">Summary:</span>
                            <span className="text-primary-800">{selectedPage.summary}</span>
                        </div>
                    </div>

                    {/* PDF Preview */}
                    <div className="relative group bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden min-h-[400px] flex items-center justify-center">
                         {isLoadingImage ? (
                            <div className="flex flex-col items-center gap-3 text-slate-400">
                                <Spinner className="w-8 h-8 text-primary-500" />
                                <span className="text-sm">Rendering Page {selectedPage.pageNumber}...</span>
                            </div>
                         ) : pageImage ? (
                             <>
                                <img 
                                    src={pageImage} 
                                    alt={`Page ${selectedPage.pageNumber}`} 
                                    className="w-full h-auto object-contain max-h-[800px]"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                             </>
                         ) : (
                             <div className="text-slate-400 text-sm">Preview unavailable</div>
                         )}
                    </div>

                </div>
            )}
        </div>
      </div>
    </div>
  );
};