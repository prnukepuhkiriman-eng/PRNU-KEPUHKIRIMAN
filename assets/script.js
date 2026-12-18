const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();

// Editor konten sederhana: penyimpanan lokal per browser dan ekspor HTML.
(()=> {
  const storageKey='prnu-kepuhkiriman-content-v1';
  const selectors=[
    '.brand strong','.brand small','.topbar-inner span','.hero .eyebrow','.hero .overline',
    '.hero h1','.hero-desc','.hero-location','.hero-bottom-inner span',
    '.welcome .section-kicker','.welcome h2','.welcome-text p','.arrow-link',
    '.values-grid h3','.values-grid p','.management .section-kicker','.management h2',
    '.notice-panel strong','.notice-panel p','.activities .section-kicker','.activities h2',
    '.heading-note','.empty-content .tag','.empty-content h3','.empty-content p',
    '.gallery .section-kicker','.gallery h2','.gallery-placeholder strong','.gallery-placeholder p',
    '.contact-section .section-kicker','.contact-section h2','.contact-desc',
    '.contact-row small','.contact-row strong','.contact-foot','.footer-main>p'
  ];
  const nodes=[];
  selectors.forEach(selector=>document.querySelectorAll(selector).forEach((el,index)=>{
    if(el.closest('#siteEditor'))return;
    if(!nodes.includes(el)){el.dataset.editId='edit-'+nodes.length;nodes.push(el);}
  }));
  const editor=document.getElementById('siteEditor');
  if(!editor)return;
  const status=document.getElementById('editorStatus');
  const start=document.getElementById('toggleEdit');
  const save=document.getElementById('saveEdit');
  const cancel=document.getElementById('cancelEdit');
  const download=document.getElementById('downloadEdit');
  const original=nodes.map(el=>el.innerHTML);
  let editing=false;
  const saved=(()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'{}')}catch(e){return {}}})();
  nodes.forEach((el,i)=>{const value=saved[el.dataset.editId];if(typeof value==='string')el.innerHTML=value;});
  function setMode(on){
    editing=on;document.body.classList.toggle('edit-active',on);
    nodes.forEach(el=>{el.contentEditable=String(on);el.spellcheck=on;});
    start.textContent=on?'Keluar mode edit':'Mulai edit';
    save.disabled=!on;cancel.disabled=!on;
    status.textContent=on?'Mode edit aktif':'Mode lihat';
  }
  start.addEventListener('click',()=>setMode(!editing));
  save.addEventListener('click',()=>{
    const data={};nodes.forEach(el=>data[el.dataset.editId]=el.innerHTML);
    try{localStorage.setItem(storageKey,JSON.stringify(data));status.textContent='Tersimpan di browser';setMode(false);}
    catch(e){status.textContent='Penyimpanan gagal';}
  });
  cancel.addEventListener('click',()=>{
    nodes.forEach((el,i)=>{const value=saved[el.dataset.editId];el.innerHTML=typeof value==='string'?value:original[i];});
    setMode(false);
  });
  download.addEventListener('click',()=>{
    const clone=document.documentElement.cloneNode(true);
    clone.querySelectorAll('#siteEditor').forEach(el=>el.remove());
    clone.querySelectorAll('[data-edit-id]').forEach(el=>{el.removeAttribute('contenteditable');el.removeAttribute('spellcheck');el.removeAttribute('data-edit-id');});
    const blob=new Blob(['<!doctype html>\\n'+clone.outerHTML],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');
    a.href=url;a.download='index-prnu-kepuhkiriman.html';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    status.textContent='HTML berhasil diunduh';
  });
})();
