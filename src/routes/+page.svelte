<script lang="ts" module>
  let launchRedirectDone = false
</script>

<script lang="ts">
  import { goto } from '$app/navigation'
  import Home from '#lib/components/home/Home.svelte'
  import { settingsState } from '#lib/state/settings.svelte.ts'
  import { reportComponentBoundaryError } from '#lib/core/componentBoundaryDiagnostics.ts'
  import { t } from '#lib/i18n/index.svelte.ts'

  const DEFAULT_VIEW_PATHS: Record<string, string> = {
    library:    '/library',
    browse:     '/browse',
    downloads:  '/downloads',
    recent:     '/recent',
    extensions: '/extensions',
  }

  $effect(() => {
    if (!settingsState.loaded || launchRedirectDone) return
    launchRedirectDone = true
    const path = DEFAULT_VIEW_PATHS[settingsState.settings.defaultView ?? 'home']
    if (path) goto(path, { replace: true })
  })

  function reportHomeRootError(error: unknown) {
    reportComponentBoundaryError('Home.Root', error)
  }
</script>

<svelte:boundary onerror={reportHomeRootError}>
  <Home />
  {#snippet failed(_error, reset)}
    <div class="home-root-render-fallback" role="alert">
      <p>{t('home.renderError')}</p>
      <button type="button" onclick={reset}>{t('common.retry')}</button>
    </div>
  {/snippet}
</svelte:boundary>

<style>
  .home-root-render-fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 100%;
    height: 100%;
    padding: 24px;
    color: var(--text-muted);
    text-align: center;
  }
  .home-root-render-fallback p { margin: 0; }
  .home-root-render-fallback button {
    border: 1px solid var(--border-base);
    border-radius: var(--radius-md);
    padding: 8px 14px;
    color: var(--text-primary);
    background: var(--surface-raised);
    cursor: pointer;
  }
</style>
