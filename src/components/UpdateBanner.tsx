import { reloadApp, useUpdate } from '../services/updates';

export function UpdateBanner() {
  const { isWaiting } = useUpdate();
  if (!isWaiting) return null;
  return (
    <div className="toast" role="status">
      <span>Neue Version ist da.</span>
      <button type="button" onClick={reloadApp}>
        Neu laden
      </button>
    </div>
  );
}
