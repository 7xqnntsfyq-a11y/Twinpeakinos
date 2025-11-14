export function isUnauthorizedError(error: unknown): boolean {
  if (error instanceof Error) {
    // Check if the error message matches the pattern "401: <something>Unauthorized"
    return /^401: .*Unauthorized/.test(error.message);
  }
  return false;
}