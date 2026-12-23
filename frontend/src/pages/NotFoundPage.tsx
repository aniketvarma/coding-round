import { Link } from 'react-router';
import { PageMessage } from '../components/PageMessage';
import { useDocumentTitle } from '../lib/use-document-title';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <PageMessage
      title="Page not found"
      action={<Link to="/">See all problems</Link>}
    >
      There's nothing at this address.
    </PageMessage>
  );
}
