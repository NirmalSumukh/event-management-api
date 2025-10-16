// Format success response
const formatResponse = (data, message = 'Success', meta = null) => {
  const response = {
    success: true,
    message,
    data,
  };
  
  if (meta) {
    response.meta = meta;
  }
  
  return response;
};

// Format error response
const formatError = (message, statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
    statusCode,
  };
  
  if (errors) {
    response.errors = errors;
  }
  
  return response;
};

// Format validation errors
const formatValidationErrors = (errors) => {
  return errors.map(error => ({
    field: error.param || error.path,
    message: error.msg,
    value: error.value,
  }));
};

// Format paginated response
const formatPaginatedResponse = (data, page, limit, total) => {
  return {
    success: true,
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(total),
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
};

module.exports = {
  formatResponse,
  formatError,
  formatValidationErrors,
  formatPaginatedResponse,
};
