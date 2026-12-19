import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const url=window.PRNU_SUPABASE_URL,key=window.PRNU_SUPABASE_ANON_KEY;
const $=id=>document.getElementById(id), loginPanel=$("loginPanel"), dashboard=$("dashboard"), status=$("status");
const fields=["tagline","hero_description","about","program1_title","program1_text","program2_title","program2_text","program3_title","program3_text","contact_address","whatsapp","email"];
function say(message){if(status)status.textContent=message;}
if(!url||!key||url.startsWith("ISI_")||key.startsWith("ISI_")){
 loginPanel.innerHTML="<p class='admin-muted'>Koneksi Supabase belum diatur. Isi Project URL dan Publishable Key pada assets/supabase-config.js di GitHub, lalu muat ulang halaman ini.</p>";
}else{
 const sb=createClient(url,key);
 const bucket=sb.storage.from("prnu-media");
 const safeName=name=>name.toLowerCase().replace(/[^a-z0-9._-]/g,"-");
 async function loadContent(){
  say("Memuat konten...");
  const {data,error}=await sb.from("site_content").select("content").eq("id",1).single();
  if(error){say("Gagal memuat konten: "+error.message);return;}
  const form=$("contentForm");fields.forEach(k=>form.elements[k].value=data.content?.[k]??"");
  say("Konten berhasil dimuat. Silakan edit lalu simpan.");
 }
 async function loadMedia(){
  const {data,error}=await bucket.list("",{sortBy:{column:"created_at",order:"desc"},limit:100});
  if(error){say("Gagal memuat media: "+error.message);return;}
  const wrap=$("mediaList");wrap.innerHTML="";
  (data||[]).filter(file=>file.id).forEach(file=>{
   const {data:pub}=bucket.getPublicUrl(file.name),isVideo=/\.(mp4|webm|mov)$/i.test(file.name);
   const item=document.createElement("div");item.className="media-item";
   const preview=document.createElement(isVideo?"video":"img");preview.src=pub.publicUrl;
   if(isVideo){preview.controls=true;preview.muted=true;preview.playsInline=true;}else{preview.alt="Dokumentasi PRNU";}
   const del=document.createElement("button");del.type="button";del.textContent="Hapus";
   del.addEventListener("click",async()=>{if(!confirm("Hapus media ini?"))return;const {error}=await bucket.remove([file.name]);say(error?"Gagal menghapus: "+error.message:"Media berhasil dihapus.");await loadMedia();});
   item.append(preview,del);wrap.append(item);
  });
  if(!wrap.children.length)wrap.textContent="Belum ada foto atau video dokumentasi.";
 }
 function show(user){
  loginPanel.classList.toggle("hidden",!!user);dashboard.classList.toggle("hidden",!user);
  if(user){$("adminIdentity").textContent=user.email||"Admin";loadContent();loadMedia();}
 }
 $("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();say("Memeriksa akun...");
  const {data,error}=await sb.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  if(error){say("Login gagal: "+error.message);return;}show(data.user);say("Login berhasil.");
 });
 $("logout").addEventListener("click",async()=>{const {error}=await sb.auth.signOut();if(error){say(error.message);return;}show(null);say("Anda sudah keluar.");});
 $("contentForm").addEventListener("submit",async e=>{
  e.preventDefault();const content={};fields.forEach(k=>content[k]=e.currentTarget.elements[k].value.trim());
  say("Menyimpan perubahan...");
  const {data:existing,error:readError}=await sb.from("site_content").select("content").eq("id",1).maybeSingle();
  if(readError){say("Gagal membaca data: "+readError.message);return;}
  const {error}=await sb.from("site_content").upsert({id:1,content:{...(existing?.content||{}),...content},updated_at:new Date().toISOString()});
  say(error?"Gagal menyimpan: "+error.message:"Berhasil disimpan. Buka ulang website publik untuk melihat perubahan.");
 });
 $("uploadHero").addEventListener("click",async()=>{
  const file=$("heroMedia").files[0];if(!file){say("Pilih foto utama terlebih dahulu.");return;}
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)){say("Format foto tidak didukung.");return;}
  if(file.size>5*1024*1024){say("Ukuran foto utama maksimal 5 MB.");return;}
  const path="hero/"+Date.now()+"-"+safeName(file.name);say("Mengunggah foto utama...");
  const {error:upErr}=await bucket.upload(path,file,{upsert:false,contentType:file.type});
  if(upErr){say("Gagal mengunggah: "+upErr.message);return;}
  const {data:existing,error:readError}=await sb.from("site_content").select("content").eq("id",1).single();
  if(readError){say("Foto terunggah, tetapi data konten gagal dibaca: "+readError.message);return;}
  const {error}=await sb.from("site_content").update({content:{...(existing.content||{}),hero_image:path},updated_at:new Date().toISOString()}).eq("id",1);
  say(error?"Foto terunggah, tetapi gagal ditetapkan: "+error.message:"Foto utama berhasil diperbarui.");
  $("heroMedia").value="";
 });
 $("uploadMedia").addEventListener("click",async()=>{
  const files=Array.from($("mediaFiles").files);if(!files.length){say("Pilih foto atau video terlebih dahulu.");return;}
  const allowed=["image/jpeg","image/png","image/webp","video/mp4","video/webm","video/quicktime"];
  for(const file of files){
   if(!allowed.includes(file.type)){say("Format tidak didukung: "+file.name);return;}
   const limit=file.type.startsWith("video/")?50*1024*1024:5*1024*1024;
   if(file.size>limit){say(file.name+" melebihi batas "+(limit/1024/1024)+" MB.");return;}
  }
  for(let i=0;i<files.length;i++){
   const file=files[i],path=Date.now()+"-"+i+"-"+safeName(file.name);say("Mengunggah "+(i+1)+"/"+files.length+": "+file.name);
   const {error}=await bucket.upload(path,file,{upsert:false,contentType:file.type});
   if(error){say("Gagal mengunggah "+file.name+": "+error.message);return;}
  }
  $("mediaFiles").value="";say("Semua media berhasil diunggah.");await loadMedia();
 });
 sb.auth.getSession().then(({data,error})=>{if(error)say(error.message);show(data.session?.user||null);});
 sb.auth.onAuthStateChange((_event,session)=>show(session?.user||null));
}