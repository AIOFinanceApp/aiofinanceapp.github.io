// Use the publication build date in the owner's time zone, independent of the policy date.
export function copyrightYear(date = new Date()) {
  return new Intl.DateTimeFormat('en-US',{year:'numeric',timeZone:'America/Chicago'}).format(date);
}

const slots = {
  apple: {name:'App Store', host:'apps.apple.com', path:/^\/(?:[a-z]{2}\/)?app\/(?:[^/]+\/)?id\d+\/?$/, badge:'assets/store/app-store.svg'},
  android: {name:'Google Play', host:'play.google.com', path:/^\/store\/apps\/details\/?$/, badge:'assets/store/google-play.svg'}
};

export const featurePages = [
  ['financial-management', 'Financial Management', 'Manage a budget without bank connections. Compare recorded net worth, plan cash flow and check upcoming bills.'],
  ['financial-planning', 'Financial Planning', 'Explore Monte Carlo Analysis, retirement planning, financing, Sandbox, rentals and business decisions.'],
  ['estate-reporting', 'Estate &amp; Reporting', 'Organize your estate with The Blueprint, insurance records and beneficiaries. See sample financial reports and asset schedules.'],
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
    const {status, url, priceLabel, launchMonth = null} = availability[key];
    if (!['coming-soon','live'].includes(status)) throw Error('Invalid store status for '+key);
    if (priceLabel !== null && (typeof priceLabel !== 'string' || !priceLabel.trim() || priceLabel.length > 60)) throw Error('Invalid price label for '+key);
    if (status === 'coming-soon' && (url !== null || priceLabel !== null)) throw Error('Unlisted platforms cannot carry URLs or prices.');
    if (launchMonth !== null && (typeof launchMonth !== 'string' || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(launchMonth))) throw Error('Use YYYY-MM for the planned launch month.');
    if (status === 'live') {
      const parsed = new URL(url);
      const androidApp = key !== 'android' || /^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(parsed.searchParams.get('id') || '');
      if ((key === 'android' && parsed.searchParams.getAll('id').length !== 1) || parsed.protocol !== 'https:' || parsed.host !== slot.host || !slot.path.test(parsed.pathname) || !androidApp || parsed.username || parsed.password || parsed.hash) {
        throw Error('Use the official public listing for '+key);
      }
    }
    const timing = launchMonth && new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric', timeZone:'UTC'}).format(new Date(launchMonth+'-01T00:00:00Z'));
    return {...slot, status, url, priceLabel, timing};
  });
  const live = platforms.some(p => p.status === 'live');
  const label = live ? 'Get AIO Finance' : 'Availability';
  const summary = '<div class="platform-summary">'+platforms.map(platform => {
    const listing = '<a class="store-live" href="'+escape(platform.url)+'"><img src="'+platform.badge+'" width="144" height="48" alt="Get AIO Finance on '+platform.name+'"></a>';
    const upcoming = platform.timing ? 'Planned for '+platform.timing+'. Timing may change.' : 'Coming Soon';
    return '<article><h3>'+platform.name+'</h3>'+(platform.status === 'live'
      ? listing+'<p>'+escape(platform.priceLabel || 'See listing for local pricing.')+'</p>'
      : '<p>'+upcoming+'</p>')+'</article>';
  }).join('')+'</div>';
  return {label, summary, offer:'One-time purchase', note:live ? "Check the store listing for device requirements and local pricing." : "Public downloads aren’t available yet. We’ll post store links here when they’re ready.", badges:platforms.filter(platform=>platform.status==='live').map(platform=>platform.badge), features,
    priceFaq:'<p>No. AIO Finance is designed for a one-time purchase. See the <a href="./#availability">availability section</a> for storefront pricing and availability.</p>'};
}

const supportedCopy = {
  deviceSync: 'Device Sync keeps Personal records in sync on supported iPhones and iPads using the same Apple Account.',
  householdSharing: 'Household Sharing uses separate Apple Accounts and a shared workspace on supported iPhones and iPads.',
  appleCloudBackup: 'Optional iCloud backup requires a compatible Apple build.',
  androidCloudBackup: 'Optional Google Drive backup requires a compatible Android build.'
};

export function platformNote(features, key) {
  const enabled = name => features[name] === 'supported-builds';
  if (key === 'deviceSyncHelp') return enabled('deviceSync') ? supportedCopy.deviceSync+' Enable it on each device in More → Settings → Backup &amp; Sync.' : 'Device Sync is currently unavailable.';
  if (key === 'householdHelp') return enabled('householdSharing') ? supportedCopy.householdSharing+' Open Profile → Household to manage access. Your Personal workspace stays separate.' : 'Household Sharing is currently unavailable.';
  if (key === 'personalAndShared') {
    if (enabled('deviceSync') && enabled('householdSharing')) {
      return 'On supported iPhones and iPads, Device Sync uses your Apple Account for Personal records. Household Sharing gives people with their own Apple Accounts access to a separate workspace.';
    }
    return ['deviceSync','householdSharing'].filter(enabled).map(name=>supportedCopy[name]).join(' ') || 'Your records stay in your Personal workspace.';
  }
  if (key === 'cloudOptions') {
    const options = [];
    if (enabled('appleCloudBackup')) options.push('iCloud on iPhone and iPad');
    if (enabled('androidCloudBackup')) options.push('Google Drive on Android');
    return options.length ? 'Compatible builds also offer optional backup to '+options.join(' or ')+'.' : '';
  }
  if (!Object.hasOwn(supportedCopy,key)) throw Error('Unknown platform note '+key);
  return enabled(key) ? supportedCopy[key] : 'Currently unavailable.';
}
