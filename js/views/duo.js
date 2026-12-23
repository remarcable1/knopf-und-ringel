import { chestPicture } from '../chest/pictures.js';
import { t } from '../i18n/index.js';
import { figure } from '../ui/crew.js';

/** Zu zweit an einer Truhe: Links steht der Käpt'n mit dem Plan, rechts der Matrose an der Truhe.
    captainIs: 0 = Käpt'n Knopf sagt an, 1 = nach dem Tausch die Krake. */
export function duoScene(captainIs) {
  const [captainName, sailorName] = t('duoRoles'),
    [captainJob, sailorJob] = t('duoJobs');
  return `<div class="duos"><div class="role"><span>${figure(captainIs, 'point')}<i class="plan"><svg viewBox="0 0 40 52" aria-hidden="true"><rect x="2" y="2" width="36" height="48" rx="5" fill="#14283a"/><rect x="5.5" y="6" width="29" height="38" rx="2" fill="#fffdf7"/><g stroke-width="5" stroke-linecap="round"><path d="M11 14h18" stroke="#2f80ed"/><path d="M11 23h18" stroke="#e8402f"/><path d="M11 32h18" stroke="#2fa65a"/></g></svg></i></span><b>${captainName}</b><small>${captainJob}</small></div>
    <svg class="waveslr" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 14c4 4 4 8 0 12M17 9c7 7 7 15 0 22M26 4c10 10 10 22 0 32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
    <div class="role"><span>${figure(1 - captainIs, 'think')}${chestPicture('half')}</span><b>${sailorName}</b><small>${sailorJob}</small></div></div>`;
}
