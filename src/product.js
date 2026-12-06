/** @type {Record<string, string>} */
const screens = {home:'Home',budget:'Budget',assets:'Assets',planning:'Planning'};
const productScript = document.currentScript;
const previewVersion = productScript instanceof HTMLScriptElement ? new URL(productScript.src).search : '';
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
  let screen = 'budget';

  /** @param {[string, string, string][]} group @returns {[string, string, string][]} */
  function themeOptions(group) {
    return group.map(([id, name, color]) => [id, defaults.has(id) ? name + ' \u00b7 Default' : name, color]);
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
    caption.textContent = title + ' \u00b7 ' + screens[screen];
    picture('theme-img', theme + '-' + screen, screens[screen] + ' screen in ' + title);
  }

  showTheme();
}
