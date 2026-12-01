import React, { Suspense, type ComponentProps, type ComponentType } from "react";

/**
 * Envuelve un import dinámico con `React.lazy` y `<Suspense>` nativos,
 * preservando el fallback visual durante la carga del chunk.
 */
export function lazyComponent<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
  Fallback?: ComponentType
): React.FC<ComponentProps<T>> {
  const LazyTarget = React.lazy(loader);
  return function LazyComponentWrapper(props: ComponentProps<T>) {
    return (
      <Suspense fallback={Fallback ? <Fallback /> : null}>
        <LazyTarget {...props} />
      </Suspense>
    );
  };
}
