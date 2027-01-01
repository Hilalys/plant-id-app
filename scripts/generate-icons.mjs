/**
 * Copies the icons the app uses from Streamline Core (@iconify-json/streamline,
 * CC BY 4.0) into src/design-system/components/Icon/icons.generated.ts.
 *
 * Only the icons listed below ship with the app, as inline SVG: no runtime
 * requests and no unused icons in the bundle. To add one, find its Streamline
 * name in the Figma Icon set, add it here, then run `npm run icons`.
 * Icon.test.tsx fails if the generated file drifts from this list or the package.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

/** App name → Streamline Core icon name. */
export const iconSources = {
  'add-circle': 'interface-add-circle-button-remove-cross-add-buttons-plus-circle',
  'set-reminder': 'interface-time-stop-watch-timer-countdown-clock',
  'warning-circle': 'interface-alert-warning-circle-warning-alert-frame-exclamation-caution-circle',
  bell: 'interface-alert-alarm-bell-2-alert-bell-ring-notification-alarm',
  clock: 'interface-time-clock-circle-clock-loading-measure-time-circle',
  'plant-pot': 'nature-ecology-potted-flower-flower-plant-tree-pot',
  'qr-code': 'money-cashier-qr-code-codes-tags-code-qr',
  repeat: 'arrow-reload-horizontal-1',
  'user-edit':
    'interface-user-edit-actions-close-edit-geometric-human-pencil-person-single-up-user-write',
  'user-id': 'interface-user-lock-actions-lock-geometric-human-person-single-up-user',
  'user-single': 'interface-user-single-close-geometric-human-person-single-up-user',
  'zoom-area': 'interface-setting-zoom-area-zoom-magnifier-square-area',
  add: 'add-1',
  attach: 'interface-edit-attachment-2-attachment-link-paperclip-unlink',
  bookmark: 'interface-bookmark-bookmarks-tags-favorite',
  'bookmark-filled': 'bookmark-solid',
  comment: 'chat-bubble-oval',
  'comment-square': 'mail-chat-bubble-square-messages-message-bubble-chat-square',
  copy: 'interface-file-clipboard-work-plain-clipboard-task-list-company-office',
  document: 'interface-file-text-text-common-file',
  eye: 'interface-edit-view-eye-eyeball-open-view',
  'eye-off': 'interface-edit-view-off-disable-eye-eyeball-hide-off-view',
  heart: 'interface-favorite-heart-reward-social-rating-media-heart-it-like-favorite-love',
  'heart-filled': 'heart-solid',
  help: 'interface-help-question-circle-circle-faq-frame-help-info-mark-more-query-question',
  language: 'interface-text-formatting-translate-options-text-translate',
  logout: 'logout-1',
  mail: 'mail-send-envelope',
  menu: 'interface-setting-menu-1-button-parallel-horizontal-lines-menu-navigation-three-hamburger',
  send: 'mail-send-email-send-email-paper-airplane',
  settings: 'interface-setting-cog-work-loading-cog-gear-settings-machine',
  share: 'share-link',
  shield:
    'interface-lock-shield-combination-combo-lock-locked-padlock-secure-security-shield-keyhole',
  user: 'interface-user-circle-circle-geometric-human-person-single-user',
  ai: 'travel-wayfinder-toilet-sign-man-toilet-sign-restroom-bathroom-user-human-person-man-male',
  back: 'interface-arrows-button-left-arrow-keyboard-left',
  calendar: 'interface-calendar-blank-calendar-date-day-month',
  bug: 'bug',
  camera: 'image-camera-1-photos-picture-camera-photography-photo-pictures',
  check: 'interface-validation-check-check-form-validation-checkmark-success-add-addition',
  'chevron-down': 'interface-arrows-button-down-arrow-down-keyboard',
  'chevron-right': 'interface-arrows-button-right-arrow-right-keyboard',
  close: 'delete-1',
  delete: 'recycle-bin-2',
  download: 'interface-download-circle-arrow-circle-down-download-internet-network-server-upload',
  edit: 'interface-edit-pencil-change-edit-modify-pencil-write-writing',
  flash: 'image-flash-1-flash-power-connect-charge-electricity-lightning',
  'flash-off': 'flash-off',
  flower: 'nature-ecology-flower-plant-tree-flower-petals-bloom',
  indoor: 'nature-ecology-potted-tree-1-tree-plant-pot',
  garden: 'nature-ecology-potted-tree-2-tree-plant-pot',
  globe: 'travel-map-earth-1-planet-earth-globe-world',
  history: 'interface-time-rewind-back-return-clock-timer-countdown',
  home: 'interface-home-3-home-house-map-roof',
  hub: 'interface-user-multiple-close-geometric-human-multiple-person-up-user',
  image: 'image-picture-flower-photos-photo-picture-camera-photography-pictures-flower',
  info: 'interface-alert-information-circle-information-frame-info-more-help-point-circle',
  leaf: 'nature-ecology-leaf-environment-leaf-ecology-plant-plants-eco',
  light:
    'interface-lighting-brightness-4-bright-adjust-brightness-adjustment-sun-raise-controls-dot',
  lightbulb: 'lightbulb',
  loading: 'interface-page-controller-loading-half-progress-loading-load-half-wait-waiting',
  outdoor: 'nature-ecology-pine-tree-plant-tree-farming-christmas-nature-plants-pine-environment',
  pet: 'travel-hotel-pet-paw-paw-foot-animals-pets-footprint-track',
  'potted-plant': 'nature-ecology-potted-plant-tree-plant-succulent-pot',
  reminder: 'interface-alert-alarm-bell-1-notification-vibrate-ring-sound-alarm-alert-bell-noise',
  ruler: 'interface-edit-ruler-ruler-company-office-supplies-work',
  scan: 'interface-page-controller-fit-screen-fit-screen-adjust-display-artboard-frame-corner',
  search: 'interface-search-glass-search-magnifying',
  sprout: 'sprout',
  tag: 'tag',
  temperature:
    'interface-weather-temperature-temperature-thermometer-weather-level-meter-mercury-measure',
  'thumb-down': 'interface-favorite-dislike-1-reward-down-thumb-hand-social-media-dislike-rating',
  'thumb-up': 'interface-favorite-like-1-reward-social-up-rating-media-like-thumb-hand',
  undo: 'interface-arrows-turn-backward-arrow-bend-curve-change-direction-return-left-back-backward',
  warning: 'interface-alert-warning-triangle-frame-alert-warning-triangle-exclamation-caution',
  wand: 'interface-edit-magic-wand-design-magic-star-supplies-tool-wand',
  water: 'interface-weather-rain-drop-drops-rain-rainy-meteorology-water-precipitation-weather',
};

/**
 * Drawn here because the package has no match: Hilal's "Join the Community"
 * arrow (Streamline Core `interface-arrows-expand-5`, turned to point inward).
 */
export const drawnIcons = {
  open: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M.5 6V1.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8m-7.5 0l7-7m-3.5 0h3.5V10"/>',
};

/** Hilal's Scan icon (`tabbar`) is the corner frame with a line across it. */
const additions = {
  scan: '<path fill="none" stroke="currentColor" stroke-linecap="round" d="M.5 7h13"/>',
};

export function loadStreamline() {
  const require = createRequire(import.meta.url);
  return JSON.parse(readFileSync(require.resolve('@iconify-json/streamline/icons.json'), 'utf8'));
}

export function buildIconData(set) {
  const copied = Object.fromEntries(
    Object.entries(iconSources).map(([name, source]) => {
      const icon = set.icons[source];
      if (!icon) throw new Error(`Streamline icon "${source}" (for "${name}") not found`);
      return [name, icon.body + (additions[name] ?? '')];
    }),
  );
  return { ...copied, ...drawnIcons };
}

function main() {
  const set = loadStreamline();
  const data = buildIconData(set);
  const out = fileURLToPath(
    new URL('../src/design-system/components/Icon/icons.generated.ts', import.meta.url),
  );
  const source = `/**
 * Generated by scripts/generate-icons.mjs. Do not edit by hand; run \`npm run icons\`.
 * Streamline Core line icons (${set.width}×${set.height} grid), CC BY 4.0, https://www.streamlinehq.com
 */
export const iconViewBox = '0 0 ${set.width} ${set.height}';

export const iconBodies = ${JSON.stringify(data, null, 2)} as const;
`;
  writeFileSync(out, source);
  execFileSync('npx', ['prettier', '--write', out], { stdio: 'inherit' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
