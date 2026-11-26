export class ApiError extends Error {
  constructor(public code: string, message: string, public status = 502) { super(message) }
}
export function publicError(error: unknown) {
  return error instanceof ApiError ? error : new ApiError('UPSTREAM_ERROR', 'El proveedor no está disponible. Inténtalo de nuevo.', 502)
}
