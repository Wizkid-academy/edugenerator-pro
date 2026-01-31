import React, { useCallback } from 'react';
import { FileData } from '../types';
import { Icons } from './Icon';

interface FileUploadProps {
  onFilesSelected: (files: FileData[]) => void;
  files: FileData[];
  onRemoveFile: (id: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, files, onRemoveFile }) => {

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    // Fix: Explicitly cast to File[] to satisfy TypeScript
    const droppedFiles = Array.from(e.dataTransfer.files) as File[];
    processFiles(droppedFiles);
  }, [onFilesSelected]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Fix: Explicitly cast to File[] to satisfy TypeScript
      const selectedFiles = Array.from(e.target.files) as File[];
      processFiles(selectedFiles);
      // Reset input value to allow selecting same files again
      e.target.value = '';
    }
  };

  const processFiles = async (fileList: File[]) => {
    const filePromises = fileList.map((file) => {
      return new Promise<FileData>((resolve, reject) => {
        try {
          const reader = new FileReader();
          reader.onload = (e) => {
            const content = e.target?.result;

            let fileContent: string | ArrayBuffer | null = null;

            if (file.type.startsWith('image/')) {
              fileContent = content as string;
            } else if (file.type === 'application/pdf') {
              fileContent = `[PDF: ${file.name}]`;
            } else if (
              file.type === 'application/msword' ||
              file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ) {
              fileContent = `[Word Doc: ${file.name}]`;
            } else if (file.type === 'text/plain') {
              fileContent = content as string;
            } else {
              fileContent = content as string;
            }

            const newFile: FileData = {
              id: Math.random().toString(36).substring(7),
              name: file.name,
              size: file.size,
              type: file.type,
              content: fileContent
            };

            resolve(newFile);
          };

          reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));

          if (file.type.startsWith('image/') || file.type === 'text/plain') {
            reader.readAsDataURL(file);
          } else {
            reader.readAsArrayBuffer(file);
          }
        } catch (error) {
          console.error('Error processing file:', error);
          reject(error);
        }
      });
    });

    try {
      const processedFiles = await Promise.all(filePromises);
      onFilesSelected(processedFiles);
    } catch (error) {
      console.error('Error processing files:', error);
    }
  };

  return (
    <div className="w-full">
      <div
        className="border-2 border-dashed border-teal-200 rounded-lg p-8 text-center hover:bg-teal-50 transition-colors cursor-pointer bg-white"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <div className="flex justify-center mb-4 text-teal-600">
          <Icons.Upload />
        </div>
        <p className="text-lg font-medium text-gray-700">Drag & Drop files here</p>
        <p className="text-sm text-gray-500 mt-2">or click to browse (PDF, Word, Images)</p>
        <input
          id="file-input"
          type="file"
          className="hidden"
          multiple
          accept=".pdf,.doc,.docx,.jpg,.png,.txt"
          onChange={handleFileInput}
        />
      </div>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map(file => (
            <div key={file.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-teal-100 rounded flex items-center justify-center text-teal-600 text-xs font-bold">
                  {file.name.split('.').pop()?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800 truncate max-w-[200px]">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
              </div>
              <button onClick={() => onRemoveFile(file.id)} className="text-red-400 hover:text-red-600 p-1">
                <Icons.Trash />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;