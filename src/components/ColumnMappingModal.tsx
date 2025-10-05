import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock } from 'lucide-react';
import { ColumnMapping, ExcelPreview, ColumnFormat } from '../types';
import { formatPreviewValue } from '../utils/dateTimeDetection';

interface ColumnMappingModalProps {
  preview: ExcelPreview | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (mapping: ColumnMapping, useHeaderRow: boolean, formats: ColumnFormat) => void;
}

const FIELD_LABELS = {
  date: 'Date',
  time: 'Time',
  rink: 'Rink',
  homeTeam: 'Home Team',
  awayTeam: 'Away Team',
  scoreKeeper: 'Score Keeper (Optional)'
};

const FORMAT_LABELS = {
  text: 'Text Format',
  excel: 'Excel Format'
};

export const ColumnMappingModal: React.FC<ColumnMappingModalProps> = ({
  preview,
  isOpen,
  onClose,
  onConfirm
}) => {
  const [mapping, setMapping] = useState<ColumnMapping>({
    date: null,
    time: null,
    rink: null,
    homeTeam: null,
    awayTeam: null,
    scoreKeeper: null
  });
  const [useHeaderRow, setUseHeaderRow] = useState(true);
  const [formats, setFormats] = useState<ColumnFormat>({
    date: null,
    time: null
  });

  useEffect(() => {
    if (preview) {
      setUseHeaderRow(preview.hasHeaderRow);
      // Try to auto-detect columns based on header names
      if (preview.hasHeaderRow) {
        const autoMapping: ColumnMapping = {
          date: null,
          time: null,
          rink: null,
          homeTeam: null,
          awayTeam: null,
          scoreKeeper: null
        };

        preview.headers.forEach((header, index) => {
          const lowerHeader = header.toLowerCase();
          if (lowerHeader.includes('date')) autoMapping.date = index;
          else if (lowerHeader.includes('time')) autoMapping.time = index;
          else if (lowerHeader.includes('rink')) autoMapping.rink = index;
          else if (lowerHeader.includes('home')) autoMapping.homeTeam = index;
          else if (lowerHeader.includes('away') || lowerHeader.includes('visitor')) autoMapping.awayTeam = index;
          else if (lowerHeader.includes('score') || lowerHeader.includes('keeper')) autoMapping.scoreKeeper = index;
        });

        // Set detected formats
        const detectedFormats: ColumnFormat = {
          date: autoMapping.date !== null ? (preview.detectedFormats[autoMapping.date] === 'excel' ? 'excel' : 'text') : null,
          time: autoMapping.time !== null ? (preview.detectedFormats[autoMapping.time] === 'excel' ? 'excel' : 'text') : null
        };
        setFormats(detectedFormats);

        setMapping(autoMapping);
      }
    }
  }, [preview, useHeaderRow]);

  if (!isOpen || !preview) return null;

  const handleMappingChange = (field: keyof ColumnMapping, columnIndex: number | null) => {
    setMapping(prev => ({
      ...prev,
      [field]: columnIndex
    }));
  };

  const handleFormatChange = (field: 'date' | 'time', format: 'text' | 'excel') => {
    setFormats(prev => ({
      ...prev,
      [field]: format
    }));
  };

  const handleConfirm = () => {
    // Validate required fields
    if (mapping.date === null || mapping.time === null || mapping.rink === null || 
        mapping.homeTeam === null || mapping.awayTeam === null) {
      alert('Please map all required fields (Date, Time, Rink, Home Team, Away Team)');
      return;
    }
    
    onConfirm(mapping, useHeaderRow, formats);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Map Excel Columns</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-150"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="mb-6">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={useHeaderRow}
              onChange={(e) => setUseHeaderRow(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              First row contains headers
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Column Mapping</h3>
            <div className="space-y-4">
              {Object.entries(FIELD_LABELS).map(([field, label]) => (
                <div key={field} className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {label} {field !== 'scoreKeeper' && <span className="text-red-500">*</span>}
                  </label>
                  <select
                    value={mapping[field as keyof ColumnMapping] ?? ''}
                    onChange={(e) => handleMappingChange(
                      field as keyof ColumnMapping, 
                      e.target.value === '' ? null : parseInt(e.target.value)
                    )}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select column...</option>
                    {preview.headers.map((header, index) => (
                      <option key={index} value={index}>
                        Column {String.fromCharCode(65 + index)}: {header}
                      </option>
                    ))}
                  </select>
                  
                  {(field === 'date' || field === 'time') && mapping[field as keyof ColumnMapping] !== null && (
                    <div className="ml-4 p-3 bg-gray-50 rounded-md">
                      <div className="flex items-center space-x-2 mb-2">
                        {field === 'date' ? <Calendar className="h-4 w-4 text-gray-500" /> : <Clock className="h-4 w-4 text-gray-500" />}
                        <span className="text-sm font-medium text-gray-700">Format Detection</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-xs text-gray-600">
                          Detected: {preview.detectedFormats[mapping[field as keyof ColumnMapping]!] || 'unknown'}
                        </div>
                        
                        <div className="flex space-x-4">
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name={`format-${field}`}
                              checked={formats[field as keyof ColumnFormat] === 'text'}
                              onChange={() => handleFormatChange(field as 'date' | 'time', 'text')}
                              className="text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Text Format</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name={`format-${field}`}
                              checked={formats[field as keyof ColumnFormat] === 'excel'}
                              onChange={() => handleFormatChange(field as 'date' | 'time', 'excel')}
                              className="text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Excel Format</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Data Preview</h3>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {preview.headers.map((header, index) => {
                        const isDateTimeColumn = mapping.date === index || mapping.time === index;
                        const columnFormat = mapping.date === index ? formats.date : mapping.time === index ? formats.time : null;
                        
                        return (
                        <th key={index} className={`px-3 py-2 text-left text-xs font-medium uppercase tracking-wider ${
                          isDateTimeColumn ? 'text-blue-600 bg-blue-50' : 'text-gray-500'
                        }`}>
                          <div className="flex items-center space-x-1">
                            <span>{String.fromCharCode(65 + index)}</span>
                            {useHeaderRow && (
                              <>
                                <span>:</span>
                                <span className="truncate max-w-20" title={header}>
                                  {header}
                                </span>
                              </>
                            )}
                            {isDateTimeColumn && columnFormat && (
                              <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">
                                {columnFormat}
                              </span>
                            )}
                          </div>
                        </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(useHeaderRow ? preview.rows.slice(1, 7) : preview.rows.slice(0, 6)).map((row, rowIndex) => (
                      <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        {row.map((cell, cellIndex) => {
                          const isDateTimeColumn = mapping.date === cellIndex || mapping.time === cellIndex;
                          const columnFormat = mapping.date === cellIndex ? formats.date : mapping.time === cellIndex ? formats.time : null;
                          const displayValue = isDateTimeColumn && columnFormat ? formatPreviewValue(cell, columnFormat) : cell;
                          
                          return (
                          <td key={cellIndex} className={`px-3 py-2 text-sm max-w-32 truncate ${
                            isDateTimeColumn ? 'text-blue-900 bg-blue-25 font-medium' : 'text-gray-900'
                          }`} title={displayValue}>
                            {displayValue}
                          </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-150"
          >
            Import Games
          </button>
        </div>
      </div>
    </div>
  );
};