import { useEffect, useRef, useState } from 'react';
import { preview } from '../config';
import { findExercise } from '../domain/exercises';
import type { Exercise } from '../types';
import { classNames } from '../utils/dom';
import { Icon } from './Icon';

const FRAME_DURATION = 1200;

type ImageVariant = 'thumbnail' | 'start' | 'end';

const FILE_ENDINGS: Record<ImageVariant, string> = { thumbnail: 't', start: '1', end: '2' };

function getImageUrl(image: string, variant: ImageVariant) {
  const fileName = `${image}-${FILE_ENDINGS[variant]}`;
  return preview?.images[fileName] ?? `${import.meta.env.BASE_URL}img/${fileName}.png`;
}

export function ExerciseThumbnail({ name }: { name: string }) {
  const exercise = findExercise(name);
  if (!exercise?.image) {
    return <span className="exercise-thumbnail">{exercise && <Icon name="dumbbell" />}</span>;
  }
  return (
    <img
      className="exercise-thumbnail"
      src={getImageUrl(exercise.image, 'thumbnail')}
      width="40"
      height="40"
      alt=""
      decoding="sync"
    />
  );
}

/** Wechselt zwischen Anfang und Ende der Bewegung. */
export function ExerciseAnimation({ exercise }: { exercise: Exercise }) {
  const ref = useRef<HTMLDivElement>(null);
  const [showsEnd, setShowsEnd] = useState(false);

  // Erst wechseln, wenn beide Bilder wirklich geladen sind. So ist nie kein Bild zu sehen.
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let isCancelled = false;
    const images = [...(ref.current?.querySelectorAll('img') ?? [])];
    Promise.all(images.map(image => image.decode()))
      .then(() => {
        if (!isCancelled) timer = setInterval(() => setShowsEnd(isEnd => !isEnd), FRAME_DURATION);
      })
      .catch(() => {});
    return () => {
      isCancelled = true;
      clearInterval(timer);
    };
  }, [exercise]);

  if (!exercise.image) return null;

  return (
    <div
      ref={ref}
      className={classNames('exercise-animation', showsEnd && 'shows-end')}
      role="img"
      aria-label={`Bewegungsablauf ${exercise.name}`}
    >
      <img src={getImageUrl(exercise.image, 'start')} width="200" height="200" alt="" />
      <img src={getImageUrl(exercise.image, 'end')} width="200" height="200" alt="" />
    </div>
  );
}
