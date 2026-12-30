import { Icon } from './Icon';

/**
 * Verdeckt die App, solange das Handy quer liegt. Wann das so ist, steht in styles/portrait.css.
 * iPhones erlauben Web-Apps keine echte Sperre. Auf Android reicht "orientation" in manifest.webmanifest.
 */
export const PortraitHint = () => (
  <div className="portrait-hint">
    <Icon name="phone" />
    <p>Bitte dreh dein Handy hochkant.</p>
  </div>
);
