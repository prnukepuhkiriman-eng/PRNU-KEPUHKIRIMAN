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
   if(error)throw error;
   const c=data.content||{};
   ["tagline","hero_description","about","program1_title","program1_text","program2_title","program2_text","program3_title","program3_text","contact_address","email"].forEach(k=>setText("[data-content='"+k+"']",c[k]));
   const number=String(c.whatsapp||"").replace(/[^0-9]/g,"");
   const phone=el("[data-content='whatsapp']");
   if(phone)phone.textContent=number?"WhatsApp: +"+number:"WhatsApp: belum diatur";
   const wa=el(".whatsapp-link");
   if(wa){wa.href=number?"https://wa.me/"+number:"https://wa.me/";wa.setAttribute("aria-label","Hubungi PRNU Kepuhkiriman melalui WhatsApp");}
   if(c.hero_image){
    const {data:hero}=bucket.getPublicUrl(c.hero_image),img=el(".hero-photo");
    if(img){img.src=hero.publicUrl;img.hidden=false;}
   }
   const {data:files,error:mediaError}=await bucket.list("",{sortBy:{column:"created_at",order:"desc"},limit:100});
   if(mediaError)throw mediaError;
   const grid=el("#galleryGrid");
   const media=(files||[]).filter(f=>f.id&&/\.(jpg|jpeg|png|webp|mp4|webm|mov)$/i.test(f.name));
   if(grid&&media.length){
    grid.innerHTML="";
    media.forEach(f=>{
     const {data:pub}=bucket.getPublicUrl(f.name),isVideo=/\.(mp4|webm|mov)$/i.test(f.name);
     const element=document.createElement(isVideo?"video":"img");
     element.src=pub.publicUrl;element.loading="lazy";
     if(isVideo){element.controls=true;element.preload="metadata";element.playsInline=true;element.setAttribute("aria-label","Video dokumentasi kegiatan PRNU");}
     else element.alt="Dokumentasi kegiatan PRNU Kepuhkiriman";
     const card=document.createElement("div");card.className="gallery-photo";card.append(element);grid.append(card);
    });
   }else if(grid){
    grid.innerHTML="<div class='gallery-empty'><div class='gallery-symbol'>▧</div><strong>Belum ada foto atau video kegiatan</strong><p>Dokumentasi kegiatan akan ditampilkan di sini.</p></div>";
   }
  }catch(e){console.error("Konten PRNU belum dapat dimuat:",e.message);}
 }
 load();
})();
