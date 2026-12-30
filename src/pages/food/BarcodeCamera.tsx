import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { isPreview } from '../../config';
import { createBarcodeReader } from '../../services/barcodeReader';

const SCAN_INTERVAL = 220;

/** Startet die Kamera und sucht, bis ein Barcode gefunden ist oder signal abbricht. */
async function scan(video: HTMLVideoElement, signal: AbortSignal): Promise<string | undefined> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment', width: { ideal: 1280 } },
  });
  try {
    if (signal.aborted) return undefined;
    video.srcObject = stream;
    await video.play();
    const readBarcode = await createBarcodeReader(video);
    while (!signal.aborted) {
      const code = await readBarcode();
      if (code) return code;
      await new Promise(resolve => setTimeout(resolve, SCAN_INTERVAL));
    }
    return undefined;
  } finally {
    stream.getTracks().forEach(track => track.stop());
  }
}

function getErrorMessage(error: unknown) {
  const isDenied = error instanceof DOMException && error.name === 'NotAllowedError';
  const reason = isDenied ? 'Die Kamera ist nicht erlaubt.' : 'Die Kamera lässt sich nicht starten.';
  return `${reason} Tipp die Nummer unten ein.`;
}

/** Kamerabild mit Rahmen. Läuft nur, solange die App sichtbar ist. */
export function BarcodeCamera({ onCode }: { onCode: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isAppVisible, setIsAppVisible] = useState(!document.hidden);
  const [errorMessage, setErrorMessage] = useState<string>();
  const handleCode = useEffectEvent(onCode);

  useEffect(() => {
    const handleVisibilityChange = () => setIsAppVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (isPreview || !isAppVisible || !videoRef.current) return;
    const controller = new AbortController();
    scan(videoRef.current, controller.signal)
      .then(code => {
        if (code && !controller.signal.aborted) handleCode(code);
      })
      .catch(error => {
        if (!controller.signal.aborted) setErrorMessage(getErrorMessage(error));
      });
    return () => controller.abort();
  }, [isAppVisible]);

  const hint = isPreview
    ? 'Die Kamera läuft erst in der App auf deinem iPhone, nicht in dieser Vorschau.'
    : 'Halt den Barcode in den Rahmen.';
  return (
    <>
      <div className="camera">
        <video ref={videoRef} playsInline muted />
        <span />
      </div>
      <p className="note" role="status">
        {errorMessage ?? hint}
      </p>
    </>
  );
}
