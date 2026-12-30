import { SectionTitle } from '../../components/layout';

/** Nennung der Quellen. Die Lizenzen verlangen das, deshalb nicht entfernen. */
export const Sources = () => (
  <>
    <SectionTitle title="Quellen" />
    <p className="note">
      Übungsbilder: <a href="https://github.com/bryllim/workout-guide">Workout Guide</a> von Bryl Lim, auf
      Basis von <a href="https://github.com/everkinetic/data">Everkinetic</a>, Lizenz{' '}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de">CC BY-SA 4.0</a>. Ausschnitt, Format
      und Strichstärke wurden angepasst.
    </p>
    <p className="note">
      Muskelfigur:{' '}
      <a href="https://www.npmjs.com/package/react-native-body-highlighter">react-native-body-highlighter</a>{' '}
      von Hicham Elabbassi, <a href="figur-LICENSE.txt">MIT-Lizenz</a>.
    </p>
    <p className="note">
      Produkte: <a href="https://de.openfoodfacts.org">Open Food Facts</a>, Lizenz ODbL.
    </p>
  </>
);
