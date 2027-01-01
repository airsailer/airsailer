// Redirects unauthenticated visitors to /login and TOTP-pending sessions to /totp
// before loading any dashboard layout or view chunks.
export default async function auth(ctx, proceed, redirect) {
  const token = sessionStorage.getItem('as_token') || localStorage.getItem('as_token') || '';
  if (!token) {
    return redirect('/login');
  }
  if (sessionStorage.getItem('as_totp_pending') === '1') {
    return redirect('/totp');
  }
  return proceed();
}
