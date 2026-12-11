// The few lines that run in <head>, before the first paint, so the person's
// Appearance choice is already on <html> when the browser draws the page (no flash
// of the wrong colours). Built in the Launcher for AO-798, moved here for AO-799
// (@comet/ui v0.9.0) so every module uses the same script.
//
// It mirrors resolveTheme() in rules.ts exactly; appearance.test.ts runs this very
// string against that function, and also pins the string byte for byte to what the
// Launcher shipped in AO-798, so the two cannot drift apart.
//
// It reads one cookie (av_theme) and sets data-av-theme on <html>. It writes
// nothing. In "Same as System" mode it also listens for the device switching
// between light and dark (sunset on a phone, say) and updates the page live.
// If it never runs (blocked, or an old cached page), ThemeSync applies the same
// rule once the page loads, so the worst case is a brief flash, never a broken page.
//
// Each app puts it in <head> as an inline script carrying that request's nonce:
//   <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
import { THEME_ATTRIBUTE, THEME_COOKIE, THEME_DEFAULT } from './rules'

export const THEME_BOOT_SCRIPT =
  '(function(){try{var d=document,h=d.documentElement,n=' +
  JSON.stringify(THEME_COOKIE + '=') +
  ',q="(prefers-color-scheme: dark)";' +
  'function dk(){try{return window.matchMedia(q).matches}catch(e){return false}}' +
  'function r(){var c=' +
  JSON.stringify(THEME_DEFAULT) +
  ';try{var p=d.cookie.split(";");for(var i=0;i<p.length;i++){var t=p[i].replace(/^\\s+/,"");' +
  'if(t.indexOf(n)===0){var v=t.slice(n.length);if(v==="light"||v==="dark"||v==="system")c=v;else c=' +
  JSON.stringify(THEME_DEFAULT) +
  '}}}catch(e){}' +
  'return c==="system"?(dk()?"dark":"light"):c}' +
  'function a(){h.setAttribute(' +
  JSON.stringify(THEME_ATTRIBUTE) +
  ',r())}' +
  'a();' +
  'try{var m=window.matchMedia(q);if(m.addEventListener)m.addEventListener("change",a);else if(m.addListener)m.addListener(a)}catch(e){}' +
  '}catch(e){}})();'
