import type { ReactNode } from 'react';
import type { ApiResource } from '../api/useApiResource.js';

type Props = {
  title: string;
  description: string;
  resource: ApiResource<unknown>;
  empty: boolean;
  emptyMessage: string;
  children: ReactNode;
};

export function CapabilityCard({ title, description, resource, empty, emptyMessage, children }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {resource.status === 'loading' && <p role="status">Loading {title.toLowerCase()}...</p>}
        {resource.status === 'error' && <p role="alert">Unable to load {title.toLowerCase()}: {resource.message}</p>}
        {resource.status === 'success' && empty && <p role="status">{emptyMessage}</p>}
        {resource.status === 'success' && !empty && children}
      </div>
    </section>
  );
}
