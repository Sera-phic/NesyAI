/**
 * Signup page — real JWT auth (see components/auth/AuthForm).
 */

import { Suspense } from 'react';
import AuthForm from '@/components/auth/AuthForm';

export default function SignupPage() {
  return (
    <Suspense>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
