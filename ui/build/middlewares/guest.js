// Redirects already-authenticated visitors away from /login straight into the dashboard.
export default async function guest(ctx, proceed, redirect) {
  const token = sessionStorage.getItem('as_token') || localStorage.getItem('as_token') || '';
  if (token && sessionStorage.getItem('as_totp_pending') !== '1') {
    const role = sessionStorage.getItem('as_role') || localStorage.getItem('as_role') || '';
    return redirect(role === 'super_admin' || role === 'admin' ? '/nodes' : '/servers');
  }
  return proceed();
}
