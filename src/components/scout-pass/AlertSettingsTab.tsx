'use client'

import WebhooksPanel from './WebhooksPanel'
import TelegramPanel from './TelegramPanel'

export default function AlertSettingsTab() {
  return (
    <div className="space-y-8" data-testid="scout-pass-settings-root">
      <WebhooksPanel />
      <TelegramPanel />
    </div>
  )
}
