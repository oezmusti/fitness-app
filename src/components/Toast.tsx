import { hideToast, useToast } from '../stores/toast';

export function Toast() {
  const { toast } = useToast();
  const undo = () => {
    hideToast();
    toast?.onUndo?.();
  };
  return (
    <div role="status">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.onUndo && (
            <button type="button" onClick={undo}>
              Rückgängig
            </button>
          )}
        </div>
      )}
    </div>
  );
}
