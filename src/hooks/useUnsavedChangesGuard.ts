import { useCallback, useState } from "react";

export function useUnsavedChangesGuard(isDirty: boolean) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const guardedNavigate = useCallback(
    (next: () => void) => {
      if (isDirty) {
        setIsModalOpen(true);
        return;
      }
      next();
    },
    [isDirty],
  );

  const confirmNavigation = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const cancelNavigation = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  return {
    isModalOpen,
    guardedNavigate,
    confirmNavigation,
    cancelNavigation,
  };
}
