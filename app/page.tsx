/**
 * Root route ("/").
 * The app starts at auth: logged-in users go straight to the dashboard,
 * everyone else is sent to the login page.
 */

import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';

export default async function Home() {
  const session = await getSession();
  redirect(session ? '/dashboard' : '/login');
}
