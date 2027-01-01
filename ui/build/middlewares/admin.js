// Prevents non-admin users from loading admin-only view chunks (fail-closed).
// Authoritative RBAC is always enforced on the backend API.
export default async function admin(ctx, proceed, redirect) {
  const role = sessionStorage.getItem('as_role') || localStorage.getItem('as_role') || '';
  if (role !== 'super_admin' && role !== 'admin') {
    return redirect('/servers');
  }
  return proceed();
}
