const slots = {
  apple: {name:'App Store', devices:'iPhone and iPad', host:'apps.apple.com', path:/^\/(?:[a-z]{2}\/)?app\/(?:[^/]+\/)?id\d+\/?$/, badge:'assets/store/app-store.svg'},
  android: {name:'Google Play', devices:'Android', host:'play.google.com', path:/^\/store\/apps\/details\/?$/, badge:'assets/store/google-play.svg'}
};

export const featurePages = [
  ['financial-management', 'Financial Management', 'Review your budget, account balances, cash flow calendar, financial history and statement analysis.'],
  ['financial-planning', 'Financial Planning', 'Explore Monte Carlo Analysis, retirement planning, financing, Sandbox, rentals and business decisions.'],
  ['estate-reporting', 'Estate &amp; Reporting', 'Map ownership in Blueprint and prepare financial statements, asset schedules and planning reports.'],
  ['household-privacy', 'Household &amp; Privacy', 'Understand private and shared workspaces, encrypted local storage, sync and optional backup.']
];

const escape = value => String(value).replace(/[&<>"']/g, mark => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[mark]));

export function storefront(availability) {
  if (!availability || !availability.apple || !availability.android) throw Error('Configure both storefronts.');
  const features = availability.features;
  if (!features || ['deviceSync','householdSharing','appleCloudBackup','androidCloudBackup'].some(key => !['supported-builds','unavailable'].includes(features[key]))) {
    throw Error('Configure supported platform features independently of store listings.');
  }
  const platforms = Object.entries(slots).map(([key, slot]) => {
    const {status, url, priceLabel} = availability[key];
    if (!['coming-soon','live'].includes(status)) throw Error('Invalid store status for '+key);
    if (priceLabel !== null && (typeof priceLabel !== 'string' || !priceLabel.trim() || priceLabel.length > 60)) throw Error('Invalid price label for '+key);
    if (status === 'coming-soon' && (url !== null || priceLabel !== null)) throw Error('Unlisted platforms cannot carry URLs or prices.');
    if (status === 'live') {
      const parsed = new URL(url);
      const androidApp = key !== 'android' || /^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(parsed.searchParams.get('id') || '');
      if (parsed.protocol !== 'https:' || parsed.host !== slot.host || !slot.path.test(parsed.pathname) || !androidApp || parsed.username || parsed.password || parsed.hash) {
        throw Error('Use the official public listing for '+key);
      }
    }
    return {...slot, status, url, priceLabel};
  });
  if (platforms[1].status === 'live' && platforms[0].status !== 'live') throw Error('Apple public availability precedes Android.');
  const purchasing = '<div class="store-slots" aria-label="Download options">'+platforms.map(platform => platform.status === 'live'
    ? '<a class="store-live" href="'+escape(platform.url)+'"><img src="'+platform.badge+'" width="144" height="48" alt="Download on '+platform.name+'"></a>'
    : '<span class="store-soon"><small>Coming Soon</small><strong>'+platform.name+'</strong></span>').join('')+'</div>';
  const summary = '<div class="platform-summary">'+platforms.map(platform => '<article><h3>'+platform.devices+'</h3><p>'+
    (platform.status === 'live' ? 'Available on '+platform.name+'. '+(platform.priceLabel ? escape(platform.priceLabel) : 'See listing for local pricing.') : 'Coming soon to '+platform.name+'.')+
    '</p></article>').join('')+'</div>';
  return {purchasing, summary, badges:platforms.filter(platform=>platform.status==='live').map(platform=>platform.badge), features,
    priceFaq:'<p>AIO Finance is a one-time purchase with no subscription. See the <a href="./#availability">Download section</a> for storefront pricing and availability.</p>'};
}

const supportedCopy = {
  deviceSync: 'Keep your Personal workspace current across supported iPhone and iPad builds using the same Apple Account.',
  householdSharing: 'Invite people who use their own Apple Accounts into a separate Household workspace on supported iPhone and iPad builds.',
  appleCloudBackup: 'Optional iCloud backup requires a compatible Apple build.',
  androidCloudBackup: 'Optional Google Drive backup requires a compatible Android build.'
};

export function platformNote(features, key) {
  return features[key] === 'supported-builds' ? supportedCopy[key] : 'Currently unavailable.';
}

