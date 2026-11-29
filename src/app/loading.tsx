import { FullPageLoader } from '@/components/ui/LoadingSpinner';

/**
 * Root Next.js App Router suspense loading boundary.
 */
export default function Loading() {
  return <FullPageLoader />;
}
