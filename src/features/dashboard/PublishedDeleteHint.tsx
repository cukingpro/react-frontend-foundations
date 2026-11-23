import { useId } from 'react';
import { Button } from '../../components/ui/Button';

export function PublishedDeleteHint() {
  const hint = useId();
  return (
    <span>
      <Button
        type="button"
        variant="secondary"
        aria-disabled="true"
        aria-describedby={hint}
      >
        Xóa
      </Button>
      <small className="delete-hint" id={hint}>
        Hủy xuất bản trước khi xóa.
      </small>
    </span>
  );
}
