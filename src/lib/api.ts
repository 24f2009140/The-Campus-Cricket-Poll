import type { AggregateResults, VoteChoice } from './validation';

export interface ApiErrorPayload {
  error: string;
  message: string;
  choice?: VoteChoice;
  votedAt?: string;
  receiptToken?: string;
  results?: AggregateResults | null;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly payload: ApiErrorPayload;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message || 'Request failed');
    this.status = status;
    this.payload = payload;
  }
}

export interface CheckStatusResponse {
  hasVoted: boolean;
  pollStatus: 'open' | 'closed';
  requireToken: boolean;
  choice?: VoteChoice;
  votedAt?: string;
  receiptToken?: string;
  results?: AggregateResults | null;
}

export interface SubmitVoteResponse {
  status: 'recorded';
  choice: VoteChoice;
  votedAt: string;
  receiptToken: string;
  results: AggregateResults | null;
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiClientError(res.status, {
      error: 'INVALID_RESPONSE',
      message: 'Unexpected server response. Please try again.',
    });
  }
}

export async function checkStudentStatus(
  rollNumber: string,
  token: string
): Promise<CheckStatusResponse> {
  const res = await fetch('/api/check-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rollNumber, token }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const err = await parseJson<ApiErrorPayload>(res);
    throw new ApiClientError(res.status, err);
  }

  return parseJson<CheckStatusResponse>(res);
}

export async function submitCricketVote(
  rollNumber: string,
  token: string,
  choice: VoteChoice
): Promise<SubmitVoteResponse> {
  const res = await fetch('/api/vote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rollNumber, token, choice }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const err = await parseJson<ApiErrorPayload>(res);
    throw new ApiClientError(res.status, err);
  }

  return parseJson<SubmitVoteResponse>(res);
}

export async function fetchLiveResults(receiptToken: string): Promise<AggregateResults> {
  const res = await fetch('/api/results', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${receiptToken}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const err = await parseJson<ApiErrorPayload>(res);
    throw new ApiClientError(res.status, err);
  }

  return parseJson<AggregateResults>(res);
}
