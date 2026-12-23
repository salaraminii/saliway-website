// The address of the visitor, used only to count uses per day (lib/sali/guards.ts). Only a hash of it is ever stored.
// Vercel sets these headers itself and throws away values from outside, so a visitor can't invent an address:
// https://vercel.com/docs/headers/request-headers

/**
 * An IPv6 home connection has billions of addresses, but one network number (the first 64 bits).
 * The limits count the network, so nobody gets new tries with a new address.
 */
export function network(ip: string): string {
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (v4) return v4[1];
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.toLowerCase().split('%')[0].split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const full = tail === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return `${full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

export function clientIp(headers: Pick<Headers, 'get'>): string {
  const first = (name: string) => headers.get(name)?.split(',')[0]?.trim();
  return network(first('x-vercel-forwarded-for') || first('x-forwarded-for') || first('x-real-ip') || 'unknown');
}
