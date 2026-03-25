import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

/**
 * Input — forwardRef Component
 *
 * Demonstrates: forwardRef, component composition, TypeScript generics
 *
 * forwardRef lets a parent component pass a ref through this component
 * down to the underlying <input> DOM element. Without forwardRef,
 * refs are blocked at the component boundary and can't reach the DOM node.
 *
 * Common use cases: auto-focus, measuring dimensions, integrating with
 * animation libraries, or imperative scroll/select operations.
 *
 * displayName is required so React DevTools shows a useful name
 * instead of "ForwardRef" for forwardRef-wrapped components.
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = '', ...props }, ref) => {
    const base =
      'w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm ' +
      'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 ' +
      'placeholder-gray-400 dark:placeholder-gray-500 ' +
      'focus:outline-none focus:ring-2 focus:ring-violet-400';

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {label}
          </label>
        )}
        {/* ref is forwarded to the real DOM <input> node */}
        <input ref={ref} className={`${base} ${className}`} {...props} />
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
