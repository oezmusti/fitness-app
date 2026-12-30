import { type ReactNode, useRef } from 'react';
import { LinkRow } from './buttons';

interface FileRowProps {
  title: string;
  description?: ReactNode;
  onSelect: (file: File) => void;
}

/** Zeile in einer Liste, mit der sich eine JSON-Datei auswählen lässt */
export function FileRow({ title, description, onSelect }: FileRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <LinkRow title={title} description={description} onClick={() => inputRef.current?.click()} />
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        aria-label={title}
        hidden
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) onSelect(file);
          // Damit sich dieselbe Datei noch einmal wählen lässt
          event.target.value = '';
        }}
      />
    </>
  );
}
