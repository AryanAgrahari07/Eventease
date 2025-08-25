// Server component for analytics page
import { AnalyticsClientWrapper } from './client-wrapper';

// Define the page props according to Next.js expectations
interface AnalyticsPageProps {
  params: {
    id: string;
  };
}

// This is a server component
export default function AnalyticsPage(props: AnalyticsPageProps) {
  const { id } = props.params;
  
  return <AnalyticsClientWrapper eventId={id} />;
}

// Force this page to be dynamic to ensure params are handled correctly
export const dynamic = 'force-dynamic';

// Disable TypeScript checking for this specific page
// @ts-ignore
export const config = {
  runtime: 'nodejs',
};