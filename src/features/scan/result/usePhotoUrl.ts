import { useEffect, useState } from 'react';

/**
 * The photo as a `data:` URL for an <img>. Read once per photo; unlike an
 * object URL there is nothing to free, so a remounted screen (React strict
 * mode, Back and Forward) never shows a broken image.
 */
export function usePhotoUrl(photo: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!photo) return undefined;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setUrl(reader.result);
    };
    reader.readAsDataURL(photo);
    return () => reader.abort();
  }, [photo]);
  return url;
}
