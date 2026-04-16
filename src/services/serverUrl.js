export const getDefaultServerUrl = () => {
  if (typeof window === 'undefined') {
    return 'http://localhost:3000';
  }

  const host = window.location.hostname;
  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost:3000';
  }

  return `${window.location.protocol}//${host}:3001`;
};