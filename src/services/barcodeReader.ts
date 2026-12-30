/* Erkennt Barcodes in Bildern. Die Bibliothek wird erst beim ersten Scan geladen. */
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

const MAX_WIDTH = 1000;
/** Höhe des Ausschnitts im Verhältnis zur Breite. Dort liegt der Rahmen auf dem Bildschirm. */
const CROP_RATIO = 0.5;

/** Schneidet die Mitte des Kamerabilds aus. */
function captureFrame(video: HTMLVideoElement, canvas: HTMLCanvasElement): ImageData | undefined {
  const { videoWidth, videoHeight } = video;
  if (!videoWidth) return undefined;
  canvas.width = Math.min(MAX_WIDTH, videoWidth);
  canvas.height = Math.round(canvas.width * CROP_RATIO);
  const cropHeight = videoWidth * CROP_RATIO;
  const cropTop = (videoHeight - cropHeight) / 2;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context?.drawImage(video, 0, cropTop, videoWidth, cropHeight, 0, 0, canvas.width, canvas.height);
  return context?.getImageData(0, 0, canvas.width, canvas.height);
}

/** Liefert eine Funktion, die im aktuellen Kamerabild nach einem Barcode sucht. */
export async function createBarcodeReader(video: HTMLVideoElement) {
  const { prepareZXingModule, readBarcodes } = await import('zxing-wasm/reader');
  prepareZXingModule({ overrides: { locateFile: () => new URL(wasmUrl, document.baseURI).href } });
  const canvas = document.createElement('canvas');

  return async (): Promise<string | undefined> => {
    const frame = captureFrame(video, canvas);
    if (!frame) return undefined;
    const results = await readBarcodes(frame, {
      formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'],
      tryHarder: true,
    });
    return results.find(result => result.isValid)?.text;
  };
}
