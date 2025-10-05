export const detectColumnFormat = (columnData: string[]): 'text' | 'excel' | 'mixed' => {
  if (columnData.length === 0) return 'text';
  
  let textCount = 0;
  let excelCount = 0;
  
  columnData.forEach(cell => {
    if (!cell || cell.trim() === '') return;
    
    const cellStr = String(cell).trim();
    
    // Check if it's an Excel serial number (numeric value that could be a date)
    const numericValue = parseFloat(cellStr);
    if (!isNaN(numericValue) && numericValue > 1 && numericValue < 100000) {
      // Likely Excel date serial number
      excelCount++;
    } else if (isTextDateTime(cellStr)) {
      // Likely text date/time
      textCount++;
    }
  });
  
  if (textCount > excelCount) return 'text';
  if (excelCount > textCount) return 'excel';
  if (textCount > 0 || excelCount > 0) return 'mixed';
  return 'text';
};

export const isTextDateTime = (value: string): boolean => {
  if (!value || typeof value !== 'string') return false;
  
  const trimmed = value.trim();
  
  // Common date patterns
  const datePatterns = [
    /^\d{1,2}\/\d{1,2}\/\d{2,4}$/, // MM/DD/YYYY or M/D/YY
    /^\d{1,2}-\d{1,2}-\d{2,4}$/, // MM-DD-YYYY or M-D-YY
    /^\d{4}-\d{1,2}-\d{1,2}$/, // YYYY-MM-DD
    /^\d{1,2}\.\d{1,2}\.\d{2,4}$/, // MM.DD.YYYY
    /^[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{2,4}$/, // Month DD, YYYY
  ];
  
  // Common time patterns
  const timePatterns = [
    /^\d{1,2}:\d{2}(\s*(AM|PM))?$/i, // HH:MM or HH:MM AM/PM
    /^\d{1,2}:\d{2}:\d{2}(\s*(AM|PM))?$/i, // HH:MM:SS or HH:MM:SS AM/PM
    /^\d{1,2}:\d{2}$/i, // Simple HH:MM format
    /^\d{1,2}:\d{2}\s*(AM|PM)$/i, // HH:MM AM/PM with space
  ];
  
  return datePatterns.some(pattern => pattern.test(trimmed)) || 
         timePatterns.some(pattern => pattern.test(trimmed));
};

export const formatPreviewValue = (value: string, format: 'text' | 'excel'): string => {
  if (!value || value.trim() === '') return value;
  
  if (format === 'excel') {
    const numericValue = parseFloat(value);
    if (!isNaN(numericValue)) {
      try {
        // Convert Excel serial date to readable format
        const excelEpoch = new Date(1900, 0, 1);
        const days = numericValue - 2; // Excel date system adjustment
        const date = new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
        
        if (numericValue < 1) {
          // Time only (fractional part)
          const hours = Math.floor(numericValue * 24);
          const minutes = Math.floor((numericValue * 24 * 60) % 60);
          return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        } else {
          // Date or datetime
          return date.toLocaleDateString();
        }
      } catch (error) {
        return value;
      }
    }
  }
  
  return value;
};

export const formatTimeTo12Hour = (timeStr: string): string => {
  if (!timeStr || timeStr.trim() === '') return timeStr;
  
  // If it already contains AM/PM, return as is
  if (/\s*(AM|PM)/i.test(timeStr)) {
    return timeStr;
  }
  
  // Try to parse as 24-hour format (HH:MM or H:MM)
  const timeMatch = timeStr.match(/^(\d{1,2}):(\d{2})$/);
  if (timeMatch) {
    const hours = parseInt(timeMatch[1]);
    const minutes = timeMatch[2];
    
    if (hours === 0) {
      return `12:${minutes} AM`;
    } else if (hours < 12) {
      return `${hours}:${minutes} AM`;
    } else if (hours === 12) {
      return `12:${minutes} PM`;
    } else {
      return `${hours - 12}:${minutes} PM`;
    }
  }
  
  // If we can't parse it, return as is
  return timeStr;
};

export const parseDateTime = (dateStr: string, timeStr: string, dateFormat: 'text' | 'excel', timeFormat: 'text' | 'excel'): Date => {
  let gameDate: Date;
  
  if (dateFormat === 'excel') {
    const numericDate = parseFloat(dateStr);
    if (!isNaN(numericDate)) {
      const excelEpoch = new Date(1900, 0, 1);
      const days = numericDate - 2;
      gameDate = new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
    } else {
      gameDate = new Date(dateStr);
    }
  } else {
    gameDate = new Date(dateStr);
  }
  
  // If time is provided, we can use it to set the time portion
  if (timeStr && timeFormat === 'excel') {
    const numericTime = parseFloat(timeStr);
    if (!isNaN(numericTime) && numericTime < 1) {
      const hours = Math.floor(numericTime * 24);
      const minutes = Math.floor((numericTime * 24 * 60) % 60);
      gameDate.setHours(hours, minutes, 0, 0);
    }
  }
  
  return gameDate;
};

export const parseExcelTime = (timeStr: string, timeFormat: 'text' | 'excel' = 'text'): string => {
  if (!timeStr || timeStr.trim() === '') return '';
  
  if (timeFormat === 'excel') {
    const numericTime = parseFloat(timeStr);
    if (!isNaN(numericTime)) {
      if (numericTime < 1) {
        // Time only (fractional part)
        const hours = Math.floor(numericTime * 24);
        const minutes = Math.floor((numericTime * 24 * 60) % 60);
        const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        return formatTimeTo12Hour(timeString);
      } else {
        // Full datetime - extract time portion
        const excelEpoch = new Date(1900, 0, 1);
        const days = numericTime - 2;
        const date = new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
        const timeString = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        return formatTimeTo12Hour(timeString);
      }
    }
  }
  
  // For text format, just apply 12-hour formatting
  return formatTimeTo12Hour(String(timeStr));
};