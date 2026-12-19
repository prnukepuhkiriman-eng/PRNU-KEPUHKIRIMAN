(() => {
  const url = window.PRNU_SUPABASE_URL, key = window.PRNU_SUPABASE_ANON_KEY;
  const ready = url && key && !url.startsWith("ISI_") && !key.startsWith("ISI_");
  const el = (s) => document.querySelector(s);
  const setText = (selector, value) => { const n=el(selector); if(n && value) n.textContent=value; };
  async function load() {
    if (!ready) return;
    try {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
      const supabase=createClient(url,key);
      const {data,error}=await supabase.from("site_content").select("content").eq("id",1).single();
      if(error) throw error;
      const c=data.content||{};
      setText("[data-content='tagline']",c.tagline);
      if(c.hero_image){const {data:hero}=supabase.storage.from("prnu-media").getPublicUrl(c.hero_image);const img=document.querySelector(".hero-photo");if(img){img.src=hero.publicUrl;img.hidden=false;}}
      setText("[data-content='hero_description']",c.hero_description);
      setText("[data-content='about']",c.about);
      ["program1_title","program1_text","program2_title","program2_text","program3_title","program3_text","contact_address"].forEach(k=>setText("[data-content='"+k+"']",c[k]));
      if(c.whatsapp){const a=el(".whatsapp-link");if(a)a.href="https://wa.me/"+c.whatsapp.replace(/[^0-9]/g,"");}
      if(c.email){const n=el("[data-content='email']");if(n)n.textContent=c.email;}
      const {data:files}=await supabase.storage.from("prnu-media").list("",{sortBy:{column:"created_at",order:"desc"}});
      const grid=el("#galleryGrid");
      if(grid && files && files.length){grid.innerHTML="";files.filter(f=>/\.(jpg|jpeg|png|webp)$/i.test(f.name)).forEach(f=>{const {data}=supabase.storage.from("prnu-media").getPublicUrl(f.name);const img=document.createElement("img");img.src=data.publicUrl;img.alt="Dokumentasi kegiatan PRNU Kepuhkiriman";img.loading="lazy";const card=document.createElement("div");card.className="gallery-photo";card.append(img);grid.append(card);});}
    } catch(e){console.error("Konten PRNU belum dapat dimuat:",e.message);}
  }
  load();
})();