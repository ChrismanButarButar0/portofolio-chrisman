'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { translateDynamic } from '@/data/translateDynamic';
import english from '@/data/translations.json';
const Bahasa = createContext(null);
export function BahasaProvider({ children }) {
  const [lang, setLang] = useState('id');
  useEffect(() => {
    let saved;
    try { saved = localStorage.getItem('portfolio-language'); } catch {}
    const preferred = saved === 'id' || saved === 'en' ? saved : (navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en');
    setLang(preferred);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  function changeLanguage(value) {
    setLang(value);
    try { localStorage.setItem('portfolio-language', value); } catch {}
  }
  function t(value) {
    if (lang !== 'en' || typeof value !== 'string') return value;
    const key = value.trim();
    if (!key) return value;
    if (!Object.hasOwn(english, key)) return translateDynamic(value);
    return value.replace(key, english[key]);
  }
  return <Bahasa.Provider value={{ lang, changeLanguage, t }}>{children}</Bahasa.Provider>;
}
export function useBahasa() { return useContext(Bahasa); }
export function PilihBahasa() {
  const { lang, changeLanguage } = useBahasa();
  return <select aria-label="Language / Bahasa" value={lang} onChange={e => changeLanguage(e.target.value)} style={{font:'inherit', color:'inherit', background:'#075365', border:'1px solid currentColor', borderRadius:8, padding:'4px 6px'}}>
    <option value="id">ID</option><option value="en">EN</option>
  </select>;
}
