import React, { useRef } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  error?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, isProcessing, error }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        onFileSelect(file);
      }
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div 
        onClick={isProcessing ? undefined : handleClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300
          flex flex-col items-center justify-center gap-4 bg-white shadow-sm
          ${isProcessing ? 'border-slate-200 cursor-not-allowed opacity-75' : 'border-primary-300 hover:border-primary-500 hover:bg-primary-50/50 cursor-pointer'}
        `}
      >
        <div className={`p-4 rounded-full ${isProcessing ? 'bg-slate-100' : 'bg-primary-100 text-primary-600'}`}>
          {isProcessing ? (
            <div className="animate-pulse">
               <FileText className="w-8 h-8 text-slate-400" />
            </div>
          ) : (
            <Upload className="w-8 h-8" />
          )}
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-slate-800">
            {isProcessing ? 'Processing Document...' : 'Upload PDF Document'}
          </h3>
          <p className="text-slate-500 mt-2 text-sm">
            {isProcessing ? 'Extracting text and analyzing principal pages.' : 'Drag & drop or click to browse'}
          </p>
        </div>

        <input 
          type="file" 
          ref={inputRef}
          onChange={handleInputChange}
          accept="application/pdf"
          className="hidden"
          disabled={isProcessing}
        />
      </div>
      
      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};