import { useEffect, useState } from 'react';

export type PermissionWord = 'Allowed' | 'Asks first' | 'Blocked' | 'Unknown';

const words: Record<PermissionState, PermissionWord> = {
  granted: 'Allowed',
  prompt: 'Asks first',
  denied: 'Blocked',
};

/**
 * What the browser says about a permission ("camera"), kept up to date while
 * the screen is open. "Unknown" when the browser won't tell (Safari, Firefox
 * for the camera).
 */
export function usePermission(
  name: string,
  permissions: Permissions | undefined = globalThis.navigator?.permissions,
): PermissionWord {
  const [word, setWord] = useState<PermissionWord>('Unknown');
  useEffect(() => {
    let status: PermissionStatus | undefined;
    let active = true;
    const update = () => {
      if (active && status) setWord(words[status.state]);
    };
    permissions
      ?.query({ name } as PermissionDescriptor)
      .then((result) => {
        status = result;
        update();
        status.addEventListener('change', update);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      status?.removeEventListener('change', update);
    };
  }, [name, permissions]);
  return word;
}
