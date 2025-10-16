// Check if date string is valid ISO 8601 format
const isValidDate = (dateString) => {
  if (!dateString) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

// Check if date is in the future
const isFutureDate = (dateString) => {
  if (!isValidDate(dateString)) return false;
  
  const date = new Date(dateString);
  const now = new Date();
  return date > now;
};

// Check if date is in the past
const isPastDate = (dateString) => {
  if (!isValidDate(dateString)) return false;
  
  const date = new Date(dateString);
  const now = new Date();
  return date < now;
};

// Format date to ISO string
const toISOString = (dateString) => {
  if (!isValidDate(dateString)) {
    throw new Error('Invalid date format');
  }
  return new Date(dateString).toISOString();
};

// Get date difference in days
const getDaysDifference = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Check if date is within range
const isDateInRange = (dateString, startDate, endDate) => {
  if (!isValidDate(dateString) || !isValidDate(startDate) || !isValidDate(endDate)) {
    return false;
  }
  
  const date = new Date(dateString);
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  return date >= start && date <= end;
};

// Format date for display
const formatDateForDisplay = (dateString) => {
  if (!isValidDate(dateString)) return 'Invalid Date';
  
  const date = new Date(dateString);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
};

module.exports = {
  isValidDate,
  isFutureDate,
  isPastDate,
  toISOString,
  getDaysDifference,
  isDateInRange,
  formatDateForDisplay,
};
