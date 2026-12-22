import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Platform, type View } from 'react-native';

/**
 * A file dropped in a browser (Expo web). It is the browser's `File`; typed by the fields apps
 * read, because React Native has no DOM types.
 */
export interface DroppedFile {
  name: string;
  size: number;
  type: string;
}

interface DragEventLike {
  preventDefault: () => void;
  dataTransfer: { types: readonly string[]; files: ArrayLike<DroppedFile> } | null;
}

interface DropTarget {
  addEventListener: (type: string, listener: (event: DragEventLike) => void) => void;
  removeEventListener: (type: string, listener: (event: DragEventLike) => void) => void;
}

// A mouse or trackpad: a computer, where files can be dragged in. Phones and tablets cannot.
// React Native has no DOM types: the browser's matchMedia is typed by what is read.
const hasFinePointer = () => {
  const { matchMedia } = globalThis as { matchMedia?: (query: string) => { matches: boolean } };

  return matchMedia?.('(pointer: fine)').matches ?? false;
};

/**
 * Lets files be dropped on a View in a computer browser. Phones have no drag and drop, so nothing
 * is attached there, nor when `onDropFiles` is left out.
 */
export const useFileDropTarget = (
  onDropFiles: ((files: DroppedFile[]) => void) | undefined,
  isDisabled = false
) => {
  const [isOver, setIsOver] = useState(false);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const onDropRef = useRef(onDropFiles);
  onDropRef.current = onDropFiles;
  const canDrop = Platform.OS === 'web' && hasFinePointer() && Boolean(onDropFiles) && !isDisabled;

  useEffect(() => {
    // On the web a View is a div: listen for drag events on it directly.
    const node = ref.current as unknown as DropTarget | null;

    if (!canDrop || !node?.addEventListener) {
      return undefined;
    }

    // dragleave also fires when the pointer moves onto a child: count entries instead.
    let depth = 0;
    const hasFiles = (event: DragEventLike) => event.dataTransfer?.types.includes('Files') ?? false;
    const enter = (event: DragEventLike) => {
      if (!hasFiles(event)) {
        return;
      }

      event.preventDefault();
      depth += 1;
      setIsOver(true);
    };
    const over = (event: DragEventLike) => {
      if (hasFiles(event)) {
        event.preventDefault();
      }
    };
    const leave = () => {
      depth = Math.max(0, depth - 1);

      if (depth === 0) {
        setIsOver(false);
      }
    };
    const drop = (event: DragEventLike) => {
      event.preventDefault();
      depth = 0;
      setIsOver(false);
      const files = Array.from(event.dataTransfer?.files ?? []);

      if (files.length > 0) {
        onDropRef.current?.(files);
      }
    };

    node.addEventListener('dragenter', enter);
    node.addEventListener('dragover', over);
    node.addEventListener('dragleave', leave);
    node.addEventListener('drop', drop);

    return () => {
      node.removeEventListener('dragenter', enter);
      node.removeEventListener('dragover', over);
      node.removeEventListener('dragleave', leave);
      node.removeEventListener('drop', drop);
    };
  }, [canDrop]);

  return { ref, isOver, canDrop };
};
