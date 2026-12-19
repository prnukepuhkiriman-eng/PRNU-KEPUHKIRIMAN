(() => {
 const url=window.PRNU_SUPABASE_URL,key=window.PRNU_SUPABASE_ANON_KEY;
 const ready=url&&key&&!url.startsWith("ISI_")&&!key.startsWith("ISI_");
 const el=s=>document.querySelector(s);
 const setText=(selector,value)=>{const node=el(selector);if(node&&value!==undefined&&value!==null)node.textContent=value;};
 async function load(){
  if(!ready)return;
  try{
   const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2");
   const supabase=createClient(url,key),bucket=supabase.storage.from("prnu-media");
   const {data,error}=await supabase.from("site_content").select("content").eq("id",1).single();
   if(error)throw error;const c=data.content||{};
   setText("[data-content='tagline']",c.tagline);setText("[data-content='hero_description']",c.hero_description);setText("[data-content='about']",c.about);
   ["program1_title","program1_text","program2_title","program2_text","program3_title","program3_text","contact_address","email"].forEach(k=>setText("[data-content='"+k+"']",c[k]));
   if(c.whatsapp){const a=el(".whatsapp-link"),number=c.whatsapp.replace(/[^0-9]/g,"");if(a){a.href="https://wa.me/"+number;a.target="_blank";}}
   const phone=el("[data-content='whatsapp']");if(phone&&c.whatsapp)phone.textContent="WhatsApp: "+c.whatsapp;
   if(c.hero_image){const {data:hero}=bucket.getPublicUrl(c.hero_image);const img=el(".hero-photo");if(img){img.src=hero.publicUrl;img.hidden=false;}}
   const {data:files,error:mediaError}=await bucket.list("",{sortBy:{column:"created_at",order:"desc"},limit:100});
   if(mediaError)throw mediaError;
   const grid=el("#galleryGrid");
   const media=(files||[]).filter(f=>f.id&&/\.(jpg|jpeg|png|webp|mp4|webm|mov)$/i.test(f.name));
   if(grid&&media.length){grid.innerHTML="";media.forEach(f=>{
    const {data:pub}=bucket.getPublicUrl(f.name),isVideo=/\.(mp4|webm|mov)$/i.test(f.name);
    const element=document.createElement(isVideo?"video":"img");element.src=pub.publicUrl;element.loading="lazy";
    if(isVideo){element.controls=true;element.preload="metadata";element.playsInline=true;element.setAttribute("aria-label","Video dokumentasi kegiatan PRNU");}
    else{element.alt="Dokumentasi kegiatan PRNU Kepuhkiriman";}
    const card=document.createElement("div");card.className="gallery-photo";card.append(element);grid.append(card);
   });}
   else if(grid){grid.innerHTML="<div class='gallery-empty'><div class='gallery-symbol'>▧</div><strong>Belum ada foto atau video kegiatan</strong><p>Dokumentasi kegiatan akan ditampilkan di sini.</p></div>";}
  }catch(e){console.error("Konten PRNU belum dapat dimuat:",e.message);}
 }
 load();
})();