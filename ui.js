const forms = {
  today:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bank:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
  quiz:'M6 4h12a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 4v17m4-12h4m-4 4h3',
  errors:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4 0v5m0 3h.01',
  graph:'M4 20v-7m7 7V4m7 16V9M2 20h20',
  lessons:'m2 9 10-5 10 5-10 5zm4 3v5c4 3 8 3 12 0v-5m4-3v7',
  archive:'M3 4h18v5H3zm1 5v11h16V9m-10 4h4',
  import:'M4 6h16m-4-4 4 4-4 4M20 18H4m4-4-4 4 4 4',
  arrow:'M4 12h15m-6-6 6 6-6 6', back:'M20 12H4l6-6m-6 6 6 6', chevron:'m9 6 6 6-6 6',
  check:'m4 12 5 5L20 6', close:'m6 6 12 12M6 18 18 6', menu:'M3 6h18M3 12h18M3 18h18',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5L22 2m-5 1v4h4',
  shield:'M12 2 3.5 5v6c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5zm-4 10 3 3 5-6',
  pen:'m4 15 12-12 5 5-12 12-6 1 1-6Zm9-9 5 5M13 21h8',
  book:'M12 6C9 4 5 4 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1zm0 0v14',
  moon:'M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5', upload:'M12 16V3m5 5-5-5-5 5M4 15v5h16v-5',
  clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0Zm-9-5v5l4 2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  cloud:'M6 18a5 5 0 0 1 0-10 6 6 0 0 1 11-1 5.5 5.5 0 0 1 1 11Z',
  scales:'M12 4v16m-5 0h10M3 7l9-3 9 3M5 7l-3 7h6zm14 0-3 7h6zM2 14q3 4 6 0m8 0q3 4 6 0',
  globe:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18',
  code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',
  lock:'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',
  cut:'M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12',
  access:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7.5h.01M8 10.5q4 1 8 0m-4 .5v3m0 0-2 4m2-4 2 4',
  flag:'M5 22V3c5-4 9 4 15 0v11c-6 4-10-4-15 0', external:'M13 4h7v7M20 4 9 15m1-10H4v15h15v-6',
  layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  pause:'M8 5v14m8-14v14', play:'M6 4v16l13-8z',
  building:'m2 8 10-5 10 5H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 20h20'
};
export function icon(key, size=19) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${forms[key]}"/></svg>`;
}
export function esc(text) {
  return String(text).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
}
export const btn=(op,label,id='',cls='secondary',attr='')=>`<button class="${cls}" data-do="${op}" data-id="${esc(id)}" ${attr}>${label}</button>`;
export const link=(href,label)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label} ${icon('external',14)}</a>`;
export const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const shortDate=iso=>new Date(iso).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'});
export function badge(block) {
  const glyph={G1:'book',G2:'globe',G3:'graph',G4:'scales',E1:'target',E2:'shield',E3:'code',E4:'cloud',E5:'shield',E6:'lock',E7:'layers',E8:'building',EXTRA:'scales'};
  return `<span class="badge ${block}">${icon(glyph[block],21)}</span>`;
}
export const empty=(glyph,title,info,action='')=>`<div class="empty panel">${icon(glyph,33)}<h2>${title}</h2><p>${info}</p>${action}</div>`;
export function download(name,obj) {
  const url=URL.createObjectURL(new Blob([typeof obj==='string'?obj:JSON.stringify(obj,null,2)],{type:'application/json'}));
  const a=document.createElement('a'); a.href=url; a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}