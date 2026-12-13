export const site = 'https://yayotron.github.io';
export const base = '/backend-side';

export function sitePath(path = ''): string {
  return `${base}/${path.replace(/^\/+/, '')}`;
}
