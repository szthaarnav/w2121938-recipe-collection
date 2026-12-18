import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  recipeTitle: string;
  isDeleting?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDeleteModal({
  isOpen,
  recipeTitle,
  isDeleting = false,
  error = null,
  onConfirm,
  onCancel,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={isDeleting ? () => {} : onCancel}
      title="Delete Recipe"
      closeOnBackdrop={!isDeleting}
    >
      <p className="confirm-delete-message">
        Are you sure you want to delete <strong>{recipeTitle}</strong>? This
        action cannot be undone.
      </p>

      {error && (
        <p className="confirm-delete-error" role="alert">
          {error}
        </p>
      )}

      <div className="modal-actions">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isDeleting}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={onConfirm}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete Recipe'}
        </Button>
      </div>
    </Modal>
  );
}
