declare module 'ics' {
  export interface EventAttributes {
    start: [number, number, number, number, number];
    end: [number, number, number, number, number];
    title: string;
    description?: string;
    location?: string;
    status?: 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED';
    organizer?: { name: string; email: string };
    attendees?: { name: string; email: string; rsvp?: boolean }[];
  }

  export function createEvent(
    event: EventAttributes,
    callback: (error: Error | undefined, value: string) => void
  ): void;
}