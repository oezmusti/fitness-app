import { type ReactNode, useEffect, useState } from 'react';
import { classNames } from '../utils/dom';

const CLOSE_DURATION = 260;

interface SheetProps {
  label: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Pop-up, das von unten hereinfährt. Schließt beim Tippen daneben und mit Escape. */
export function Sheet({ label, isOpen, onClose, children }: SheetProps) {
  // Der letzte Inhalt bleibt beim Schließen kurz stehen, damit die Bewegung zu sehen ist
  const [lastContent, setLastContent] = useState<ReactNode>(null);
  const [isSlidIn, setIsSlidIn] = useState(false);
  if (isOpen && children !== lastContent) setLastContent(children);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => setLastContent(null), CLOSE_DURATION);
      return () => clearTimeout(timer);
    }
    // Zwei Bilder warten, damit die Bewegung sichtbar startet
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setIsSlidIn(true));
    });
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      setIsSlidIn(false);
    };
  }, [isOpen, onClose]);

  const content = isOpen ? children : lastContent;
  if (!content) return null;
  return (
    <div className={classNames('sheet-layer', isOpen && isSlidIn && 'open')}>
      <div className="backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <i className="sheet-grip" />
        {content}
      </div>
    </div>
  );
}
