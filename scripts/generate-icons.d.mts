/** Types for generate-icons.mjs, so Icon.test.tsx can check the generated file. */
export declare const iconSources: Record<string, string>;
export declare const drawnIcons: Record<string, string>;
export declare function loadStreamline(): {
  width: number;
  height: number;
  icons: Record<string, { body: string }>;
};
export declare function buildIconData(
  set: ReturnType<typeof loadStreamline>,
): Record<string, string>;
