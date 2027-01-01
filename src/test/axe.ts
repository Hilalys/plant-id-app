import axe from 'axe-core';

/**
 * Runs axe-core on a rendered container and returns readable violations.
 * Color contrast is skipped here because jsdom cannot compute layout or
 * resolve CSS variables; contrast is enforced by tokens.test.ts instead.
 *
 * Usage: expect(await axeViolations(container)).toEqual([]);
 */
export async function axeViolations(container: Element): Promise<string[]> {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return results.violations.map(
    (violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} element(s))`,
  );
}
