import type { ReactNode } from 'react';

// A whole-page state: not found, failed to load, or still loading.
type Props = {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

export function PageMessage({ title, children, action }: Props) {
  return (
    <div className="page-message">
      <h1 className="page-message-title">{title}</h1>
      {children !== undefined && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <p className="loading" role="status">
      {children}
    </p>
  );
}
