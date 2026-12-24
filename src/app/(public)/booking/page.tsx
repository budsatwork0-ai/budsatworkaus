import { redirect } from 'next/navigation';
import { servicesPathWithQuery } from '@/app/(public)/services/lib/book-redirect';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookingPage({ searchParams }: Props) {
  redirect(servicesPathWithQuery(await searchParams));
}
