import { type DragEvent, useRef, useState } from 'react';

/**
 * Lets files be dropped on an element: spread `handlers` on it and style it by `isOver`. Nothing
 * is handled when `onDropFiles` is left out or `isDisabled` is set.
 */
export const useFileDropTarget = (
  onDropFiles: ((files: File[]) => void) | undefined,
  isDisabled = false
) => {
  const [isOver, setIsOver] = useState(false);
  // dragleave also fires when the pointer moves onto a child: count entries instead.
  const depth = useRef(0);
  const canDrop = Boolean(onDropFiles) && !isDisabled;
  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');

  const handlers = {
    onDragEnter: (event: DragEvent) => {
      if (!canDrop || !hasFiles(event)) {
        return;
      }

      event.preventDefault();
      depth.current += 1;
      setIsOver(true);
    },
    onDragOver: (event: DragEvent) => {
      if (canDrop && hasFiles(event)) {
        event.preventDefault();
      }
    },
    onDragLeave: () => {
      depth.current = Math.max(0, depth.current - 1);

      if (depth.current === 0) {
        setIsOver(false);
      }
    },
    onDrop: (event: DragEvent) => {
      if (!canDrop) {
        return;
      }

      event.preventDefault();
      depth.current = 0;
      setIsOver(false);
      const files = Array.from(event.dataTransfer.files);

      if (files.length > 0) {
        onDropFiles?.(files);
      }
    },
  };

  return { handlers, isOver, canDrop };
};
