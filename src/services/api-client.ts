const BASE_URL = '/api/v1';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export async function apiClient<T = unknown>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers: customHeaders, ...restOptions } = options;

  // Build URL with query parameters
  let url = `${BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  const response = await fetch(url, {
    credentials: 'include',
    headers,
    ...restOptions,
  });

  // Handle 401 - redirect to login
  if (response.status === 401 && typeof window !== 'undefined') {
    window.location.href = '/login';
    throw new ApiClientError('Session expired', 401, 'UNAUTHORIZED');
  }

  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new ApiClientError(
      json.message || 'Terjadi kesalahan pada server',
      response.status,
      json.error?.code,
      json.error?.details,
    );
  }

  return json as T;
}
