import { useState } from 'react';

/** Copies text to the clipboard and returns a message saying whether it worked. */
export function useCopy() {
  const [message, setMessage] = useState('');

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${what} copied.`);
    } catch {
      setMessage(`Couldn’t copy. ${what}: ${text}`);
    }
  }

  return { message, setMessage, copy };
}
