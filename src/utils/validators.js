// Validate event capacity
const validateCapacity = (capacity) => {
  const cap = parseInt(capacity);
  return !isNaN(cap) && cap >= 1 && cap <= 1000;
};

// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate string length
const validateLength = (str, min, max) => {
  const length = str ? str.trim().length : 0;
  return length >= min && length <= max;
};

// Validate positive integer
const isPositiveInteger = (value) => {
  const num = parseInt(value);
  return !isNaN(num) && num > 0 && Number.isInteger(num);
};

// Validate required fields
const validateRequiredFields = (data, requiredFields) => {
  const missing = [];
  
  requiredFields.forEach(field => {
    if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
      missing.push(field);
    }
  });
  
  return {
    isValid: missing.length === 0,
    missing,
  };
};

// Sanitize string input
const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>]/g, '');
};

module.exports = {
  validateCapacity,
  validateEmail,
  validateLength,
  isPositiveInteger,
  validateRequiredFields,
  sanitizeString,
};
