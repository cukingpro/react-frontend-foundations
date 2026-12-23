export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code = 'API_ERROR',
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class UnauthenticatedError extends ApiError {
  constructor(message = 'Your session has expired. Please sign in again.') {
    super(401, message, 'UNAUTHENTICATED');
    this.name = 'UnauthenticatedError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'You do not have permission to perform this action.') {
    super(403, message, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'We could not find the requested record.') {
    super(404, message, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(409, message, 'VALIDATION_ERROR', fieldErrors);
    this.name = 'ValidationError';
  }
}

export class SystemError extends ApiError {
  constructor(message = 'Something went wrong. Please try again.') {
    super(500, message, 'SYSTEM_ERROR');
    this.name = 'SystemError';
  }
}
