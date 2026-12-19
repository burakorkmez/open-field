import { ConvexError } from 'convex/values';

// Gateway enforces this floor separately from the price of an individual clip.
const videoMinimum = 10;
export const videoBalanceMessage = `AI Gateway requires a $${videoMinimum} team balance for video. Check the balance before retrying.`;

export async function ensureVideoBalance(key: string) {
  let balance: number;
  try {
    const response = await fetch('https://ai-gateway.vercel.sh/v1/credits', {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Balance unavailable');
    const data = await response.json();
    if (typeof data.balance !== 'number' && typeof data.balance !== 'string')
      throw new Error('Missing balance');
    balance = Number(data.balance);
    if (!Number.isFinite(balance)) throw new Error('Invalid balance');
  } catch {
    throw new ConvexError(
      'Could not verify the video balance. No job was queued. Try again later.',
    );
  }
  if (balance < videoMinimum) throw new ConvexError(videoBalanceMessage);
}
