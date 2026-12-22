import { useId, useState, type FormEvent } from 'react'
import { formatLocalTime, type MessageKey } from '../../../shared/i18n/catalog'
import { paletteIdentity, teams } from '../../../shared/theme/palettes'
import { TeamBadge } from '../../../shared/ui/TeamBadge'
import type { AppearancePreference, LocalePreference } from '../domain/preferences'
import { usePreferences } from './PreferencesProvider'
import './settings.css'

const languages: ReadonlyArray<[LocalePreference, MessageKey]> = [
  ['auto', 'automatic'], ['es', 'spanish'], ['en', 'english'],
]
const modes: ReadonlyArray<[AppearancePreference, MessageKey]> = [
  ['system', 'system'], ['light', 'light'], ['dark', 'dark'],
]

function ThemePreview() {
  const { effective, preferences, t } = usePreferences()
  const name = teams.find(({ id }) => id === effective.palette)?.name ?? t('base')
  const mode = t(effective.appearance)
  return (
    <section className="theme-preview" aria-labelledby="theme-preview-title">
      <h3 id="theme-preview-title">{t('themePreview')}</h3>
      <div className="theme-preview-frame">
        <div className="theme-preview-identity" aria-live="polite" aria-atomic="true">
          <strong>{name}</strong>
          <span>{preferences.appearance === 'system' ? `${t('system')} · ${mode}` : mode}</span>
        </div>
        <div className="theme-preview-swatches" aria-hidden="true">
          {paletteIdentity[effective.palette].map((color) => (
            <span key={color} style={{ backgroundColor: color }} />
          ))}
        </div>
        <div className="theme-preview-panel">
          <span>{t('themePreviewPanel')}</span>
          <span className="theme-preview-selection">{t('themePreviewSelection')}</span>
        </div>
      </div>
    </section>
  )
}

function TimeZoneControl() {
  const { preferences, effective, timeZones, isTimeZone, update, t } = usePreferences()
  const [zones] = useState(timeZones)
  const [enteredZone, setEnteredZone] = useState(preferences.timeZone === 'auto' ? '' : preferences.timeZone)
  const [invalid, setInvalid] = useState(false)
  const id = useId()

  function applyZone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const zone = enteredZone.trim()
    if (!isTimeZone(zone)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    update({ timeZone: zone })
  }

  if (zones === null) {
    return (
      <form className="zone-form" onSubmit={applyZone}>
        <label className="field-title" htmlFor={id}>{t('timeZone')}</label>
        <input id={id} value={enteredZone} aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : `${id}-hint`}
          onChange={(event) => { setEnteredZone(event.target.value); setInvalid(false) }} />
        <p id={`${id}-hint`} className="field-hint">{t('timeZoneHint')}</p>
        {invalid && <p id={`${id}-error`} className="field-hint" role="alert">{t('invalidZone')}</p>}
        <div className="zone-actions">
          <button type="submit">{t('applyZone')}</button>
          <button type="button" aria-pressed={preferences.timeZone === 'auto'}
            onClick={() => { setInvalid(false); setEnteredZone(''); update({ timeZone: 'auto' }) }}>
            {t('automatic')}
          </button>
        </div>
      </form>
    )
  }

  const available = new Set(['UTC', effective.timeZone, ...zones])
  return (
    <div className="zone-form">
      <label className="field-title" htmlFor={id}>{t('timeZone')}</label>
      <select id={id} aria-describedby={`${id}-hint`} value={preferences.timeZone}
        onChange={(event) => update({ timeZone: event.target.value })}>
        <option value="auto">{t('automatic')}{preferences.timeZone === 'auto' && ` · ${effective.timeZone}`}</option>
        {[...available].map((zone) => <option key={zone} value={zone}>{zone}</option>)}
      </select>
      <p id={`${id}-hint`} className="field-hint">{t('timeZoneHint')}</p>
    </div>
  )
}

export function SettingsPage({ version }: { version: string }) {
  const { effective, preferences, persistent, update, t } = usePreferences()
  const [instant] = useState(() => new Date())
  const previewTime = formatLocalTime(instant, effective.locale, effective.timeZone)

  return (
    <div className="settings-page">
      <h1>{t('settings')}</h1>
      {!persistent && <p className="storage-status" role="status">{t('unsaved')}</p>}
      <div className="settings-grid">
        <section className="settings-panel" aria-labelledby="language-time-title">
          <h2 id="language-time-title">{t('languageAndTime')}</h2>
          <fieldset>
            <legend>{t('language')}</legend>
            <div className="choice-group">
              {languages.map(([locale, label]) => (
                <label key={locale} className="choice">
                  <input className="sr-only" type="radio" name="locale" value={locale}
                    checked={preferences.locale === locale} onChange={() => update({ locale })} />
                  <span>{t(label)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <TimeZoneControl />
          <div className="time-preview" data-time-preview>
            <span className="field-title">{t('localTime')}</span>
            <time dateTime={instant.toISOString()}>{previewTime}</time>
            <span className="field-hint">{effective.timeZone}</span>
          </div>
        </section>
        <section className="settings-panel" aria-labelledby="appearance-title">
          <h2 id="appearance-title">{t('appearance')}</h2>
          <fieldset>
            <legend>{t('mode')}</legend>
            <div className="choice-group">
              {modes.map(([appearance, label]) => (
                <label key={appearance} className="choice">
                  <input className="sr-only" type="radio" name="appearance" value={appearance}
                    checked={preferences.appearance === appearance} onChange={() => update({ appearance })} />
                  <span>{t(label)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t('palette')}</legend>
            <div className="palette-grid">
              <label className="choice palette-choice">
                <input className="sr-only" type="radio" name="palette" value="base"
                  checked={preferences.palette === 'base'} onChange={() => update({ palette: 'base' })} />
                <span className="team-badge">
                  <span className="team-monogram" aria-hidden="true">CG</span>{t('base')}
                  <span className="team-accent" style={{ backgroundColor: paletteIdentity.base[0] }} aria-hidden="true" />
                </span>
              </label>
              {teams.map(({ id }) => (
                <label key={id} className="choice palette-choice">
                  <input className="sr-only" type="radio" name="palette" value={id}
                    checked={preferences.palette === id} onChange={() => update({ palette: id })} />
                  <TeamBadge teamId={id} fallbackName={t('unknownTeam')} />
                </label>
              ))}
            </div>
          </fieldset>
          <ThemePreview />
        </section>
      </div>
      <p className="app-version">
        {t('appVersion')} <span data-app-version>{version}</span>
      </p>
    </div>
  )
}
