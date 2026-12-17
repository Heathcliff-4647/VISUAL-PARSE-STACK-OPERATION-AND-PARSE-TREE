import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { parserService } from '../services/parserService';

export default function FileUploader({ title, targetType, onTextExtracted }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [extractedPreview, setExtractedPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file) => {
    setUploading(true);
    setStatusMessage(null);
    setExtractedPreview(null);

    try {
      let res;
      if (targetType === 'grammar') {
        res = await parserService.uploadGrammarFile(file);
      } else {
        res = await parserService.uploadInputFile(file);
      }

      if (res.success && res.extracted_text) {
        setExtractedPreview({
          filename: file.name,
          text: res.extracted_text,
        });
        setStatusMessage({
          type: 'success',
          text: `File "${file.name}" extracted successfully! Click Confirm to apply.`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: res.error || 'No text extracted from file.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.error || err.message || 'Failed to process file.',
      });
    } finally {
      setUploading(false);
    }
  };

  const applyExtractedText = () => {
    if (extractedPreview?.text) {
      onTextExtracted(extractedPreview.text);
      setExtractedPreview(null);
      setStatusMessage({
        type: 'success',
        text: `Extracted text from "${extractedPreview.filename}" loaded into editor!`,
      });
    }
  };

  return (
    <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
      <div>
        <h4 className="font-semibold text-sm text-gray-200 mb-1 flex items-center justify-between">
          <span>{title}</span>
          <span className="text-[11px] text-gray-400 font-normal">TXT, PDF, DOCX, PNG, JPG</span>
        </h4>
        <p className="text-xs text-gray-400 mb-4">
          Drop a document or photo. OCR will automatically extract grammar or input tokens.
        </p>

        {/* Drag and Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-blue-500 bg-blue-950/20'
              : 'border-gray-700 bg-gray-900/50 hover:border-gray-600 hover:bg-gray-900'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.pdf,.docx,.doc,.png,.jpg,.jpeg"
            onChange={handleFileInput}
            className="hidden"
          />

          {uploading ? (
            <div className="flex flex-col items-center justify-center space-y-2 py-2">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <span className="text-xs text-gray-300 font-medium">Extracting text & running OCR...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-2">
              <UploadCloud className="w-8 h-8 text-gray-500" />
              <span className="text-xs font-semibold text-gray-200">
                Drag and drop file here, or <span className="text-blue-400">browse</span>
              </span>
              <span className="text-[10px] text-gray-500">Max file size: 16 MB</span>
            </div>
          )}
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div
            className={`mt-3 p-3 rounded-lg flex items-start gap-2 text-xs ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/60 border border-emerald-800/60 text-emerald-300'
                : 'bg-red-950/60 border border-red-800/60 text-red-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Extracted Text Preview Box with Confirm Button */}
        {extractedPreview && (
          <div className="mt-4 p-3 bg-gray-900 rounded-lg border border-gray-700 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" /> Preview Extracted Content:
              </span>
              <span className="text-[10px] text-gray-500">{extractedPreview.filename}</span>
            </div>
            <textarea
              readOnly
              rows={4}
              value={extractedPreview.text}
              className="w-full bg-gray-950 border border-gray-800 rounded p-2 text-xs font-mono text-gray-200 resize-none focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setExtractedPreview(null)}
                className="px-3 py-1 rounded bg-gray-800 text-gray-300 text-xs hover:bg-gray-700 cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={applyExtractedText}
                className="px-3 py-1 rounded bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 shadow-md shadow-blue-600/30 cursor-pointer"
              >
                Confirm & Load
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
