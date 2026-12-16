import { Suspense } from 'react';
import { EventDetailsView } from '@/components/public/event-details-view';
import { Skeleton } from '@/components/ui/feedback';

async function EventRouteContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventDetailsView eventId={id} />;
}

export default function EventDetailsPage({ params }: PageProps<'/events/[id]'>) {
  return (
    <Suspense
      fallback={
        <div className="live-hub-canvas min-h-screen">
          <div className="mx-auto max-w-6xl space-y-4 px-3.5 py-6 sm:px-6 lg:px-8">
            <Skeleton className="h-14 rounded-2xl bg-[#ECE8D4]" />
            <Skeleton className="h-48 rounded-[28px] bg-[#ECE8D4]" />
          </div>
        </div>
      }
    >
      <EventRouteContent params={params} />
    </Suspense>
  );
}
