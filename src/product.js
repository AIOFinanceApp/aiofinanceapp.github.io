/** @type {Record<string, string>} */
const screens = { home: 'Home', budget: 'Budget', assets: 'Assets', planning: 'Planning' };
const scriptSource = document.currentScript?.getAttribute('src');
const previewVersion = scriptSource ? new URL(scriptSource, document.baseURI).search : '';
const featuresMenu = document.querySelector('.features-menu');
if (featuresMenu) {
  featuresMenu.addEventListener('keydown', event => {
    if (!(event instanceof KeyboardEvent) || event.key !== 'Escape' || !featuresMenu.hasAttribute('open')) return;
    featuresMenu.removeAttribute('open');
    featuresMenu.querySelector('summary')?.focus();
  });
  featuresMenu.addEventListener('focusout', event => {
    if ('relatedTarget' in event && event.relatedTarget instanceof Node && !featuresMenu.contains(event.relatedTarget)) featuresMenu.removeAttribute('open');
  });
  document.addEventListener('click', event => {
    if (event.target instanceof Node && !featuresMenu.contains(event.target)) featuresMenu.removeAttribute('open');
  });
}
/** @param {string} group @param {[string, string, string?][]} options @param {(id: string) => void} onChange */
function buttons(group, options, onChange) {
 const wrapper = document.getElementById(group);
 /** @type {Map<string, HTMLButtonElement>} */
 const controls = new Map();
 for (const [id,label,color] of options) {
   const button = document.createElement('button');
   button.type = 'button';
   button.dataset.key = id;
   button.setAttribute('aria-pressed','false');
   if (color) {
     const swatch = document.createElement('span');
     swatch.className = 'swatch';
     swatch.style.backgroundColor = color;
     button.append(swatch);
   }
   button.append(label);
   button.addEventListener('click',()=>onChange(id));
   wrapper?.append(button);
   controls.set(id,button);
 }
 return (/** @type {string} */ key) => controls.forEach((button,id)=>button.setAttribute('aria-pressed',String(id===key)));
}
/** @param {string} id @param {string} name @param {string} alt */
function picture(id, name, alt) {
 const image = document.getElementById(id);
 if (!(image instanceof HTMLImageElement)) return;
 image.src = 'assets/product/'+name+'.webp'+previewVersion;
 image.alt = alt;
 if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
   image.getAnimations().forEach(animation=>animation.cancel());
   image.animate([{opacity:.65},{opacity:1}],{duration:200});
 }
}
if (document.getElementById('dark-themes')) {
  const { dark, light } = aioThemes;
  const names = new Map([...dark, ...light].map(([id, name]) => [id, name]));
  const defaults = new Set(['dollar-dark', 'dollar-light']);
  let theme = 'dollar-dark';
  let screen = 'home';

  /** @param {[string, string, string][]} group @returns {[string, string, string][]} */
  function themeOptions(group) {
    return group.map(([id, name, color]) => [id, defaults.has(id) ? name + ' · Default' : name, color]);
  }

  /** @param {string} key */
  function selectTheme(key) {
    theme = key;
    showTheme();
  }

  const markDark = buttons('dark-themes', themeOptions(dark), selectTheme);
  const markLight = buttons('light-themes', themeOptions(light), selectTheme);
  const markScreen = buttons('theme-screens', Object.entries(screens), key => {
    screen = key;
    showTheme();
  });

  function showTheme() {
    const title = names.get(theme);
    const caption = document.getElementById('theme-caption');
    if (!title || !caption) return;
    markDark(theme);
    markLight(theme);
    markScreen(screen);
    const screenLabel = screen === 'budget' ? 'Budget Summary' : screens[screen];
    caption.textContent = title + ' \u00b7 ' + screenLabel;
    const asset = screen === 'budget' ? 'overhaul-theme-' + theme : theme + '-' + screen;
    picture('theme-img', asset, screenLabel + ' in ' + title);
  }

  showTheme();
}
