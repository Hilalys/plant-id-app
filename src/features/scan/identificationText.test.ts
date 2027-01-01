import {
  confidenceWords,
  identificationAnnouncement,
  photoTip,
  resultCardText,
} from './identificationText';

const goodPhoto = { dark: false, blurry: false };

describe('confidenceWords', () => {
  it('puts confidence in words, never numbers', () => {
    expect(confidenceWords(0.999)).toBe('Very likely');
    expect(confidenceWords(0.9)).toBe('Very likely');
    expect(confidenceWords(0.75)).toBe('Likely');
    expect(confidenceWords(0.5)).toBe('Possible');
    expect(confidenceWords(0.38)).toBe('Less likely');
    expect(confidenceWords(0.004)).toBe('Unlikely');
  });
});

describe('identificationAnnouncement', () => {
  const monstera = [{ label: 'Monstera deliciosa', score: 0.916 }];

  it('describes each step of a scan', () => {
    expect(identificationAnnouncement({ status: 'idle' })).toBe('Photo ready.');
    expect(identificationAnnouncement({ status: 'working' })).toBe('Identifying your photo.');
    expect(identificationAnnouncement({ status: 'failed', offline: false })).toBe(
      "Identification didn't work.",
    );
    expect(identificationAnnouncement({ status: 'failed', offline: true })).toBe(
      "You're offline. Identification didn't work.",
    );
  });

  it('hands over to the result screen when done', () => {
    expect(
      identificationAnnouncement({
        status: 'done',
        confident: true,
        predictions: monstera,
        quality: goodPhoto,
      }),
    ).toBe('Opening the result.');
  });
});

describe('photoTip', () => {
  it('names what to change when the photo is dark or blurry', () => {
    expect(photoTip({ dark: true, blurry: false })).toMatch(/looks dark.*brighter light/);
    expect(photoTip({ dark: false, blurry: true }, 0.6)).toMatch(/looks blurry.*focus/);
  });

  it('gives no advice when the answer is likely, even from a dark photo', () => {
    expect(photoTip({ dark: true, blurry: false }, 0.92)).toBeUndefined();
  });

  it('suggests a closer photo for a weak answer, and nothing for a sure one', () => {
    expect(photoTip(goodPhoto, 0.55)).toMatch(/closer photo of one leaf/);
    expect(photoTip(goodPhoto, 0.75)).toBeUndefined();
    expect(photoTip(goodPhoto)).toBeUndefined();
  });
});

describe('resultCardText', () => {
  const scan = (confident: boolean, scores: number[]) => ({
    photo: new Blob(['x']),
    confident,
    quality: goodPhoto,
    predictions: scores.map((score, i) => ({ label: `Plant ${i + 1}`, score })),
  });

  it('words the card like the result screen it opens', () => {
    expect(resultCardText(scan(true, [0.95, 0.02]))).toEqual({
      title: 'Plant 1',
      detail: 'Very likely match',
    });
    expect(resultCardText(scan(true, [0.55, 0.4]))).toEqual({
      title: 'Plant 1',
      detail: 'A few plants look alike',
    });
    expect(resultCardText(scan(false, [0.3]))).toEqual({
      title: "We're not sure what this is",
      detail: 'See possible matches',
    });
  });
});
