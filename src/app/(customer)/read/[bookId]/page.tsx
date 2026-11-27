import { redirect } from 'next/navigation';

export default async function ReadRedirectPage(props: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await props.params;
  redirect(`/reader/${bookId}`);
}
