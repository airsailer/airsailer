<script>
  import { store, api, notify, boot, setToken } from '../store.svelte';
  import { generateQrMatrix } from '../qr.svelte';

  let firstName = $state('');
  let lastName = $state('');
  let nameBusy = $state(false);
  let nameSynced = $state(false);
  let curPw = $state('');

  $effect(() => {
    if (!nameSynced && store.me) {
      firstName = store.me.first_name || '';
      lastName = store.me.last_name || '';
      nameSynced = true;
    }
  });

  async function saveProfileName(e) {
    e.preventDefault();
    nameBusy = true;
    try {
      const r = await api('PUT', '/api/v1/me/profile', {
        first_name: firstName.trim(),
        last_name: lastName.trim()
      });
      if (store.me) {
        store.me.first_name = r.first_name;
        store.me.last_name = r.last_name;
        store.me.display_name = r.display_name;
      }
      notify('Display name updated');
    } catch (err) {
      notify(err.message, true);
    } finally {
      nameBusy = false;
    }
  }
  let newPw = $state('');
  let confirmPw = $state('');
  let pwBusy = $state(false);

  let totpData = $state(null); // { secret_base32, otpauth_uri }
  let totpCode = $state('');
  let totpBusy = $state(false);

  let qr = $derived(totpData ? generateQrMatrix(totpData.otpauth_uri) : null);

  async function submitPasswordChange(e) {
    e.preventDefault();
    if (newPw !== confirmPw) {
      notify('New passwords do not match', true);
      return;
    }
    pwBusy = true;
    try {
      await api('POST', '/api/v1/auth/password-change', {
        current_password: curPw,
        new_password: newPw
      });
      curPw = '';
      newPw = '';
      confirmPw = '';
      notify('Password updated (other sessions revoked)');
    } catch (err) {
      notify(err.message, true);
    } finally {
      pwBusy = false;
    }
  }

  async function startTotpSetup() {
    totpBusy = true;
    try {
      totpData = await api('POST', '/api/v1/auth/totp/setup');
      totpCode = '';
    } catch (err) {
      notify(err.message, true);
    } finally {
      totpBusy = false;
    }
  }

  async function verifyTotpSetup(e) {
    e.preventDefault();
    totpBusy = true;
    try {
      const r = await api('POST', '/api/v1/auth/totp/verify', { code: totpCode.trim() });
      if (r.token) {
        setToken(r.token, store.rememberMe);
      }
      totpData = null;
      totpCode = '';
      notify('Two-factor authentication enabled');
      await boot(true);
    } catch (err) {
      notify(err.message, true);
    } finally {
      totpBusy = false;
    }
  }

  async function copySecret() {
    if (!totpData) return;
    try {
      await navigator.clipboard.writeText(totpData.secret_base32);
      notify('2FA key copied to clipboard');
    } catch {
      notify('Copy failed — select and copy manually', true);
    }
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Profile &amp; Security</h1>
    <p class="as-page-desc">Manage your account password, two-factor authentication (TOTP), and active session transport.</p>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  <div class="card">
    <div class="card-header">
      <div class="card-title">Account Profile</div>
      <div class="card-description">Identity, transport security, and active session details</div>
    </div>
    <div class="card-content">
      <div class="section" style="--gap: 1rem">
        <div class="col col-1-3">
          <div class="stack" style="--stack-gap: 0.25rem">
            <span class="as-muted" style="font-size: var(--text-xs)">Email</span>
            <span style="font-weight: 500">{store.me?.email || ''}</span>
          </div>
        </div>
        <div class="col col-1-3">
          <div class="stack" style="--stack-gap: 0.25rem">
            <span class="as-muted" style="font-size: var(--text-xs)">Platform Role</span>
            <span><span class="badge badge-secondary">{store.me?.role || 'user'}</span></span>
          </div>
        </div>
        <div class="col col-1-3">
          <div class="stack" style="--stack-gap: 0.25rem">
            <span class="as-muted" style="font-size: var(--text-xs)">Connection Transport</span>
            <span>
              {#if store.me?.via_tether}
                <span class="badge badge-secondary">airsailer-tether mTLS</span>
              {:else}
                <span class="badge badge-outline">Direct Web UI</span>
              {/if}
            </span>
          </div>
        </div>
      </div>
      <hr class="separator" style="margin: 1rem 0" />
      <form onsubmit={saveProfileName}>
        <div class="section" style="--gap: 0.75rem; align-items: end">
          <div class="col col-1-3">
            <div class="field">
              <label class="label" for="pf_fn">First Name (optional)</label>
              <input class="input" id="pf_fn" bind:value={firstName} placeholder="Jane" maxlength="80" />
            </div>
          </div>
          <div class="col col-1-3">
            <div class="field">
              <label class="label" for="pf_ln">Last Name (optional)</label>
              <input class="input" id="pf_ln" bind:value={lastName} placeholder="Doe" maxlength="80" />
            </div>
          </div>
          <div class="col col-1-3">
            <button class="button button-sm" type="submit" disabled={nameBusy}>{nameBusy ? 'Saving…' : 'Save Name'}</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <div class="section" style="--gap: 1rem">
    <div class="col col-1-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Change Password</div>
          <div class="card-description">Updating your password automatically revokes all other active sessions.</div>
        </div>
        <div class="card-content">
          <form onsubmit={submitPasswordChange}>
            <div class="field-group">
              <div class="field">
                <label class="label" for="prof_cur_pw">Current Password</label>
                <input class="input" id="prof_cur_pw" type="password" bind:value={curPw} autocomplete="current-password" required />
              </div>
              <div class="field">
                <label class="label" for="prof_new_pw">New Password (8–72 chars)</label>
                <input class="input" id="prof_new_pw" type="password" bind:value={newPw} minlength="8" maxlength="72" autocomplete="new-password" required />
              </div>
              <div class="field">
                <label class="label" for="prof_conf_pw">Confirm New Password</label>
                <input class="input" id="prof_conf_pw" type="password" bind:value={confirmPw} minlength="8" maxlength="72" autocomplete="new-password" required />
              </div>
              <div class="field">
                <button class="button" type="submit" disabled={pwBusy}>
                  {pwBusy ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="col col-1-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Two-Factor Authentication (TOTP)</div>
          <div class="card-description">Protect your account with Authy, 1Password, Bitwarden, or Google Authenticator.</div>
        </div>
        <div class="card-content">
          {#if store.me?.totp_enabled}
            <div class="alert" role="status">
              <div class="alert-title">2FA is active</div>
              <div class="alert-description">Time-based one-time passwords (RFC 6238) are enabled on this account.</div>
            </div>
          {:else if totpData}
            <div class="stack" style="--stack-gap: 0.75rem">
              {#if qr}
                <div style="display: flex; justify-content: center; padding: 0.75rem; background: #ffffff; border: 1px solid var(--border); border-radius: var(--radius-md); width: fit-content; margin: 0 auto">
                  <svg
                    viewBox={`-4 -4 ${qr.size + 8} ${qr.size + 8}`}
                    width="184"
                    height="184"
                    role="img"
                    aria-label="2FA QR Code"
                    shape-rendering="crispEdges"
                  >
                    <rect x="-4" y="-4" width={qr.size + 8} height={qr.size + 8} fill="#ffffff" />
                    {#each qr.mat as row, r}
                      {#each row as cell, c}
                        {#if cell}
                          <rect x={c} y={r} width="1" height="1" fill="#000000" />
                        {/if}
                      {/each}
                    {/each}
                  </svg>
                </div>
              {/if}
              <div class="stack" style="--stack-gap: 0.25rem">
                <span class="as-muted" style="font-size: var(--text-xs)">Manual Setup Key (Base32)</span>
                <div class="cluster" style="--cluster-gap: 0.5rem">
                  <code class="as-mono" style="padding: 0.375rem 0.5rem; background: var(--muted); border-radius: var(--radius-sm); font-size: var(--text-xs); word-break: break-all">{totpData.secret_base32}</code>
                  <button class="button button-outline button-sm" type="button" onclick={copySecret}>Copy Key</button>
                </div>
              </div>
              <form onsubmit={verifyTotpSetup}>
                <div class="field-group">
                  <div class="field">
                    <label class="label" for="prof_totp_code">6-Digit Verification Code</label>
                    <input class="input as-mono" id="prof_totp_code" bind:value={totpCode} placeholder="123456" maxlength="6" inputmode="numeric" required />
                  </div>
                  <div class="cluster" style="--cluster-gap: 0.5rem">
                    <button class="button" type="submit" disabled={totpBusy}>{totpBusy ? 'Verifying…' : 'Verify & Enable 2FA'}</button>
                    <button class="button button-outline" type="button" onclick={() => { totpData = null; }}>Cancel</button>
                  </div>
                </div>
              </form>
            </div>
          {:else}
            <div class="stack" style="--stack-gap: 0.75rem">
              <p class="as-muted" style="font-size: var(--text-sm)">2FA is not yet enabled on your account. Scan the offline QR code or enter the Base32 key in your authenticator app.</p>
              <div>
                <button class="button" type="button" onclick={startTotpSetup} disabled={totpBusy}>
                  {totpBusy ? 'Generating…' : 'Enable 2FA'}
                </button>
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>
