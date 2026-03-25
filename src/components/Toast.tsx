import { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  message: string;
  onClose: () => void;
}

/**
 * Toast — Portal Component
 *
 * Demonstrates: createPortal, useEffect (cleanup)
 *
 * createPortal renders children into a DOM node that exists OUTSIDE
 * the parent component's DOM hierarchy. This is essential for UI elements
 * like toasts, modals, and tooltips that need to escape overflow:hidden
 * or z-index stacking contexts of their ancestors.
 *
 * The toast mounts into document.body directly, ensuring it always
 * renders on top of everything else.
 */
export default function Toast({ message, onClose }: Props) {
  /**
   * useEffect with cleanup:
   * Sets a timer to auto-dismiss the toast after 2.5 s.
   * The cleanup function (return value) cancels the timer if the
   * component unmounts before the timer fires — prevents memory leaks.
   */
  useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer); // cleanup
  }, [onClose]);

  return createPortal(
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 toast-enter">
      <div className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-medium px-5 py-3 rounded-2xl shadow-2xl whitespace-nowrap">
        {message}
      </div>
    </div>,
    document.body // renders outside the React root — that's the portal
  );
}
