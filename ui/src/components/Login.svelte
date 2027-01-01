<script>
  import { goto } from 'alumna';
  import { store, api, boot, setToken, setTotpPending, toggleTheme } from './store.svelte';

  let loginEmail = $state('');
  let loginPassword = $state('');
  let loginRemember = $state(false);
  let loginBusy = $state(false);

  async function doLogin(e) {
    e.preventDefault();
    loginBusy = true;
    store.loginError = '';
    try {
      const r = await api('POST', '/api/v1/auth/login', {
        email: loginEmail.trim(),
        password: loginPassword,
        remember_me: Boolean(loginRemember)
      });
      setToken(r.token, loginRemember);
      loginPassword = '';
      if (r.totp_required) {
        setTotpPending(true);
        goto('/totp');
        return;
      }
      setTotpPending(false);
      await boot(true);
      const role = store.me?.role || '';
      goto(role === 'super_admin' || role === 'admin' ? '/nodes' : '/servers');
    } catch (err) {
      store.loginError = err.message || 'Sign in failed';
    } finally {
      loginBusy = false;
    }
  }
</script>

<div class="login" data-surface="page" style="position: relative">
  <button
    class="button button-ghost button-icon"
    type="button"
    onclick={toggleTheme}
    aria-label={store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    title={store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    style="position: fixed; top: 1rem; right: 1rem; z-index: 20"
  >
    {#if store.theme === 'dark'}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    {:else}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
    {/if}
  </button>
  <div class="login-inner">
    <div class="card">
      <div class="card-header">
        <div class="cluster" style="--cluster-gap: 0.625rem">
          <span class="login-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"/><path d="M5 17 12 4l7 13H5Z"/></svg>
          </span>
          <div class="stack" style="--stack-gap: 0.125rem">
            <div class="card-title">Airsailer</div>
            <div class="card-description">Cloud Control Plane</div>
          </div>
        </div>
      </div>
      <div class="card-content">
        {#if store.loginError}
          <div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem">
            <div class="alert-title">Sign in failed</div>
            <div class="alert-description">{store.loginError}</div>
          </div>
        {/if}
        <form onsubmit={doLogin}>
          <div class="field-group">
            <div class="field">
              <label class="label" for="em">Email</label>
              <input class="input" id="em" type="email" bind:value={loginEmail} placeholder="you@example.com" autocomplete="username" required />
            </div>
            <div class="field">
              <label class="label" for="pw">Password</label>
              <input class="input" id="pw" type="password" bind:value={loginPassword} placeholder="••••••••••••" autocomplete="current-password" required />
            </div>
            <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer; font-size: var(--text-sm)">
              <input type="checkbox" class="checkbox" id="rem" bind:checked={loginRemember} />
              <span>Remember me for 30 days</span>
            </label>
            <div class="field">
              <button class="button" type="submit" disabled={loginBusy}>{loginBusy ? 'Signing in…' : 'Sign In'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>
