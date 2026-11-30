const choiceKey = 'doscientos.funnel.cookies.v1'
const choiceAge = 180 * 24 * 60 * 60 * 1000
const banner = document.querySelector('#cookie-banner')
const dialog = document.querySelector('#cookie-preferences')
const preference = document.querySelector('#external-forms')
const footer = document.querySelector('#open-cookie-preferences')
const forms = [...document.querySelectorAll('[data-consent-form]')]
let embedLoader
let current

try {
  const stored = JSON.parse(localStorage.getItem(choiceKey) ?? 'null')
  if (typeof stored?.forms === 'boolean' && stored.expiresAt > Date.now()) current = stored.forms
} catch {
  // The visitor can still choose if browser storage is restricted.
}

function activateForm(form) {
  if (!form || form.querySelector('iframe')) return
  form.querySelector('[data-external-form-gate]').hidden = true
  form.append(form.querySelector('template').content.cloneNode(true))
  if (!embedLoader) {
    embedLoader = document.createElement('script')
    embedLoader.src = 'https://link.msgsndr.com/js/form_embed.js'
    document.body.append(embedLoader)
  }
}

function apply(choice) {
  current = choice
  try {
    localStorage.setItem(choiceKey, JSON.stringify({ forms: choice, expiresAt: Date.now() + choiceAge }))
  } catch {
    // Denial of storage must not turn into consent.
  }
  if (dialog.open) dialog.close()
  banner.hidden = true
  if (choice) {
    forms.forEach(activateForm)
  } else if (embedLoader) {
    // Remove the forms, and unload the provider's script and its listeners.
    for (const form of forms) form.querySelector('iframe')?.remove()
    location.reload()
  }
}

function showPreferences() {
  preference.checked = current === true
  if (!dialog.open) dialog.showModal()
}

banner.querySelector('[data-accept-cookies]').addEventListener('click', () => apply(true))
banner.querySelector('[data-reject-cookies]').addEventListener('click', () => apply(false))
banner.querySelector('[data-configure-cookies]').addEventListener('click', showPreferences)
footer.hidden = false
footer.addEventListener('click', showPreferences)
dialog.querySelector('[data-save-cookies]').addEventListener('click', () => apply(preference.checked))
dialog.querySelector('[data-close-cookies]').addEventListener('click', () => dialog.close())

for (const form of forms) {
  form.querySelector('[data-activate-form]').addEventListener('click', () => activateForm(form))
}
if (current === undefined) banner.hidden = false
if (current === true) forms.forEach(activateForm)
