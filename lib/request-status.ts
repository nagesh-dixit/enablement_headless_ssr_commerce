interface RequestStatus {
  firstRequestExecuted: boolean;
  hasError: boolean;
  isLoading: boolean;
}

/**
 * Headless sets `hasError` when Coveo answers with an error. When Coveo can't be reached at all there is no answer, and
 * the state only shows that no request ever completed. Without this check, an outage looks like "no results".
 */
export function hasRequestFailed({ firstRequestExecuted, hasError, isLoading }: RequestStatus): boolean {
  return hasError || (!firstRequestExecuted && !isLoading);
}
