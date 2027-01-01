<script>
  import { goto } from 'alumna';
  import { store, api, boot, logout, setToken, setTotpPending } from './store.svelte';

  let totpInput = $state('');
  let totpBusy = $state(false);

  async function doTotpVerify(e) {
    e.preventDefault();
    totpBusy = true;
    store.totpError = '';
    try {
      const r = await api('POST', '/api/v1/auth/totp/verify', { code: totpInput.trim() });
      if (r.token) setToken(r.token, store.rememberMe);
      setTotpPending(false);
      totpInput = '';
      await boot(true);
      const role = store.me?.role || '';
      goto(role === 'super_admin' || role === 'admin' ? '/nodes' : '/servers');
    } catch (err) {
      store.totpError = err.message || 'Invalid code';
    } finally {
      totpBusy = false;
    }
  }
</script>

<div class="login" data-surface="page">
  <div class="login-inner">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Two-Factor Verification</div>
        <div class="card-description">Enter the 6-digit TOTP code from your authenticator app</div>
      </div>
      <div class="card-content">
        {#if store.totpError}
          <div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem">
            <div class="alert-title">Verification failed</div>
            <div class="alert-description">{store.totpError}</div>
          </div>
        {/if}
        <form onsubmit={doTotpVerify}>
          <div class="field-group">
            <div class="field">
              <label class="label" for="tc">Authentication Code</label>
              <input class="input as-mono" id="tc" bind:value={totpInput} placeholder="123456" maxlength="6" inputmode="numeric" autocomplete="one-time-code" required />
            </div>
            <div class="cluster" style="--cluster-gap: 0.5rem">
              <button class="button" type="submit" disabled={totpBusy}>{totpBusy ? 'Verifying…' : 'Verify'}</button>
              <button class="button button-outline" type="button" onclick={logout}>Back to Login</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>
