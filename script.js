class Tugas{
  constructor(judul,jenis,prioritas,deadline,matkul="",klien="",jam="23:59",reminder=30){
    this.id=Date.now()+Math.random(); this.judul=judul; this.jenis=jenis;
    this.prioritas=prioritas; this.deadline=deadline; this.matkul=matkul; this.klien=klien; this.jam=jam; this.reminder=reminder; this.selesai=false;
  }
  tandaiSelesai(){this.selesai=!this.selesai}
  getDeadlineDate(){ return new Date(this.deadline+"T"+(this.jam||"23:59")) }
  cekTerlambat(){return !this.selesai && this.getDeadlineDate() < new Date()}
  sisaHari(){return Math.ceil((this.getDeadlineDate()-new Date())/86400000)}
  sisaMenit(){return Math.floor((this.getDeadlineDate()-new Date())/60000)}
}
class TugasKuliah extends Tugas{}
class TugasKerja extends Tugas{}
class DaftarTugas{
  constructor(){this.list=JSON.parse(localStorage.getItem("tenggatku")||"[]").map(d=>{let o=new Tugas(d.judul,d.jenis,d.prioritas,d.deadline,d.matkul||"",d.klien||"",d.jam||"23:59",d.reminder??30); Object.assign(o,d); return o})}
  simpan(){localStorage.setItem("tenggatku",JSON.stringify(this.list))}
  tambah(t){this.list.unshift(t); this.simpan()}
  hapus(id){this.list=this.list.filter(x=>x.id!=id); this.simpan()}
}
const daftar=new DaftarTugas();
let kataCari="";
let sidebarFilter="all";
let sudahTepuk=false;
const $=id=>document.getElementById(id);
let now=new Date();
$("tgl").textContent=now.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});
$("calBulan").textContent=now.toLocaleDateString("id-ID",{month:"long"}).toUpperCase();
$("calTgl").textContent=now.getDate();
$("jenis").onchange=e=>{ $("fieldKuliah").style.display=e.target.value==="kuliah"?"block":"none"; $("fieldKerja").style.display=e.target.value==="kerja"?"block":"none"; };
$("formTugas").onsubmit=e=>{
  e.preventDefault();
  try{
    let judul=$("judul").value.trim(), deadline=$("deadline").value;
    if(!judul) throw new Error("Judul tidak boleh kosong!");
    if(!deadline) throw new Error("Deadline harus diisi!");
    let data={judul, jenis:$("jenis").value, prioritas:$("prioritas").value, deadline, matkul:$("matkul").value, klien:$("klien").value, jam:$("jamDeadline").value||"23:59", reminder:parseInt($("reminderMenit").value)||30};
    let editId=$("editId").value;
    if(editId){ let t=daftar.list.find(x=>x.id==editId); Object.assign(t,data); t._terakhirBunyi=0; $("btnSimpan").textContent="🚀 Simpan Tugas"; $("btnBatal").hidden=true; $("editId").value=""; }
    else daftar.tambah(new Tugas(data.judul,data.jenis,data.prioritas,data.deadline,data.matkul,data.klien,data.jam,data.reminder));
    daftar.simpan(); e.target.reset(); $("jamDeadline").value="23:59"; $("reminderMenit").value="30"; $("fieldKuliah").style.display="none"; $("fieldKerja").style.display="none"; $("pesanError").textContent=""; render();
  }catch(err){ $("pesanError").textContent=err.message; }
};
$("btnBatal").onclick=()=>{ $("formTugas").reset(); $("editId").value=""; $("jamDeadline").value="23:59"; $("btnSimpan").textContent="🚀 Simpan Tugas"; $("btnBatal").hidden=true; };
$("cari").oninput=e=>{kataCari=e.target.value.toLowerCase(); render();};
function filterSidebar(mode, btn){
  sidebarFilter=mode;
  document.querySelectorAll(".nav").forEach(b=>b.classList.remove("active"));
  if(btn) btn.classList.add("active");
  if(mode==="all") window.scrollTo({top:0, behavior:"smooth"});
  else document.getElementById("colMendesak").scrollIntoView({behavior:"smooth"});
  render();
}
function toggle(id){
  let t=daftar.list.find(x=>x.id==id);
  t.tandaiSelesai(); daftar.simpan();
  if(t.selesai){
    let emojis=["🎉","✨","⭐","🎊","💪","🔥"];
    for(let i=0;i<18;i++){
      let c=document.createElement("div");
      c.className="confetti";
      c.textContent=emojis[Math.floor(Math.random()*emojis.length)];
      c.style.left=(Math.random()*80+10)+"%";
      c.style.top="45%";
      c.style.animationDelay=(Math.random()*0.3)+"s";
      document.body.appendChild(c);
      setTimeout(()=>c.remove(),1400);
    }
    let card=document.querySelector(`input[onclick="toggle('${id}')"]`)?.closest(".task-card");
    if(card) card.classList.add("menang");
    try{
      let ctx=new (window.AudioContext||window.webkitAudioContext)();
      let o=ctx.createOscillator(), g=ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value=880; o.type="sine";
      g.gain.setValueAtTime(0.3, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+0.4);
      o.start(); o.stop(ctx.currentTime+0.4);
    }catch(e){}
    setTimeout(()=>render(),550);
  } else {
    render();
  }
}
function edit(id){let t=daftar.list.find(x=>x.id==id); $("editId").value=t.id; $("judul").value=t.judul; $("jenis").value=t.jenis; $("prioritas").value=t.prioritas; $("deadline").value=t.deadline; $("matkul").value=t.matkul||""; $("klien").value=t.klien||""; $("jamDeadline").value=t.jam||"23:59"; $("reminderMenit").value=t.reminder??30; $("fieldKuliah").style.display=t.jenis==="kuliah"?"block":"none"; $("fieldKerja").style.display=t.jenis==="kerja"?"block":"none"; $("btnSimpan").textContent="Perbarui Tugas"; $("btnBatal").hidden=false; window.scrollTo({top:0,behavior:"smooth"});}
function hapus(id){if(confirm("Hapus tugas ini?")){daftar.hapus(id); daftar.simpan(); render();}}
function kartu(t){
  let sisaMenit=t.sisaMenit();
  let badge=t.cekTerlambat()?`<span class="badge late">Terlambat ${Math.abs(t.sisaHari())} hari</span>`:sisaMenit<=60?`<span class="badge soon">⏰ Tinggal ${sisaMenit<=0?"0":sisaMenit} menit!</span>`:t.sisaHari()<=1?`<span class="badge soon">${t.sisaHari()===0?"Hari ini!":"Besok!"}</span>`:`<span class="badge ok">Sisa ${t.sisaHari()} hari</span>`;
  let info=t.jenis==="kuliah"?`🎓 ${t.matkul||"Kuliah"}`:t.jenis==="kerja"?`💼 ${t.klien||"Kerja"}`:"🌐 Umum";
  return `<div class="task-card p-${t.prioritas} ${t.selesai?"done":""}"><div class="t-top"><div class="t-title">${t.judul}</div><span>${t.prioritas==="Tinggi"?"🔴":t.prioritas==="Sedang"?"🟡":"🟢"}</span></div><div class="t-meta">${info} • 📅 ${t.deadline} • ⏰ ${t.jam||"23:59"} • 🔔 ${t.reminder>=1440?"1 hari":t.reminder>=60?t.reminder/60+" jam":t.reminder+" mnt"} sblm</div>${badge}<div class="t-foot"><label><input type="checkbox" class="t-check" ${t.selesai?"checked":""} onclick="toggle('${t.id}')"> Selesai</label><div class="t-actions"><button onclick="edit('${t.id}')">✏️</button><button onclick="hapus('${t.id}')">🗑️</button></div></div></div>`;
}
function render(){
  let filtered=daftar.list.filter(t=>{
    if(sidebarFilter==="active" && t.selesai) return false;
    if(sidebarFilter==="late" && !t.cekTerlambat()) return false;
    if(sidebarFilter==="done" && !t.selesai) return false;
    return true;
  });
  let total=daftar.list.length, selesai=daftar.list.filter(t=>t.selesai).length, aktif=total-selesai, telat=daftar.list.filter(t=>t.cekTerlambat()).length;
  $("statTotal").textContent=total; $("statAktif").textContent=aktif; $("statTerlambat").textContent=telat; $("statSelesai").textContent=selesai;
  $("navAktif").textContent=aktif; $("navLate").textContent=telat; $("navDone").textContent=selesai;
  let persen=total?Math.round(selesai/total*100):0; $("persen").textContent=persen+"%"; $("ringFg").style.strokeDashoffset=213-(213*persen/100);
  $("motivasi").textContent=persen===100?"Semua beres! Kamu keren 🎉":persen>0?`Udah ${persen}%! Dikit lagi!`:"Mulai dari 1 tugas kecil dulu";
  $("heroSisa").textContent=daftar.list.filter(t=>!t.selesai && t.sisaHari()<=3 && t.sisaHari()>=0).length;
  let tT=daftar.list.filter(x=>!x.selesai && x.prioritas==="Tinggi").length, tS=daftar.list.filter(x=>!x.selesai && x.prioritas==="Sedang").length, tR=daftar.list.filter(x=>!x.selesai && x.prioritas==="Rendah").length, max=Math.max(tT,tS,tR,1);
  $("barTinggi").style.width=(tT/max*100)+"%"; $("barSedang").style.width=(tS/max*100)+"%"; $("barRendah").style.width=(tR/max*100)+"%";
  $("txtTinggi").textContent=tT; $("txtSedang").textContent=tS; $("txtRendah").textContent=tR;
  $("tipsText").textContent=telat>0?`Ada ${telat} tugas terlambat! Kerjakan yang itu dulu biar lega.` : tT>0?`Fokus ke ${tT} tugas prioritas Tinggi dulu.` : "Semua aman! Kamu bisa santai dikit hari ini.";
  let mendesak=filtered.filter(t=>!t.selesai && (t.cekTerlambat()||t.sisaMenit()<=60));
  let segera=filtered.filter(t=>!t.selesai && !t.cekTerlambat() && t.sisaMenit()>60);
  let done=filtered.filter(t=>t.selesai);
  $("countMendesak").textContent=mendesak.length; $("countSegera").textContent=segera.length; $("countSelesai").textContent=done.length;
  $("colMendesak").innerHTML=mendesak.map(kartu).join("")||"<p style='text-align:center;color:#a1a1aa;font-size:13px'>Aman, gak ada yang mendesak 🎉</p>";
  $("colSegera").innerHTML=segera.map(kartu).join("")||"<p style='text-align:center;color:#a1a1aa;font-size:13px'>Belum ada tugas segera</p>";
  $("colSelesai").innerHTML=done.map(kartu).join("")||"<p style='text-align:center;color:#a1a1aa;font-size:13px'>Belum ada yang selesai</p>";
  $("emptyState").style.display=filtered.length?"none":"block";
  // CEK APA SEMUA TUGAS UDAH BERES?
  if(total>0 && selesai===total && !sudahTepuk){
    sudahTepuk=true;
    tepukTangan();
    rayakanSemuaBeres();
  }
  if(total===0 || selesai!==total){
    sudahTepuk=false;
  }
  let boxHasil=$("hasilCari");
  if(boxHasil){
    if(kataCari){
      let hasil=daftar.list.filter(t=> t.judul.toLowerCase().includes(kataCari) || (t.matkul||"").toLowerCase().includes(kataCari) || (t.klien||"").toLowerCase().includes(kataCari));
      boxHasil.innerHTML = hasil.length ? `<p style="font-size:12px;color:#71717a;margin:0">Ditemukan ${hasil.length} tugas untuk "${kataCari}":</p>` + hasil.map(t=>`<div style="background:#f8fafc;border:1px solid #e5e7eb;padding:10px 12px;border-radius:10px;font-size:13px"><b>${t.judul}</b><div style="color:#71717a;font-size:11px">📅 ${t.deadline} • ⏰ ${t.jam||"23:59"} • ${t.selesai?"✅ Selesai":t.cekTerlambat()?"🔴 Terlambat":"🟡 Aktif"}</div><div style="margin-top:6px;display:flex;gap:6px"><button onclick="edit('${t.id}')" style="border:0;background:#eef2ff;padding:5px 10px;border-radius:8px;cursor:pointer">✏️ Edit</button><button onclick="toggle('${t.id}')" style="border:0;background:#dcfce7;padding:5px 10px;border-radius:8px;cursor:pointer">✔️ Selesai</button></div></div>`).join("") : `<p style="font-size:13px;color:#ef4444">Gak ada tugas yang namanya "${kataCari}"</p>`;
    } else {
      boxHasil.innerHTML="";
    }
  }
}
function exportData(){let a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(daftar.list)],{type:"application/json"})); a.download="tenggatku.json"; a.click();}
$("btnExport").onclick=exportData;
$("fileImport").onchange=e=>{let f=e.target.files[0]; if(!f) return; let r=new FileReader(); r.onload=()=>{try{let d=JSON.parse(r.result); d.forEach(x=>{if(!daftar.list.some(y=>y.judul===x.judul && y.deadline===x.deadline)) daftar.list.push(Object.assign(new Tugas(x.judul,x.jenis,x.prioritas,x.deadline,x.matkul,x.klien,x.jam,x.reminder),x))}); daftar.simpan(); render(); alert("Import berhasil!")}catch(err){alert("File rusak")}}; r.readAsText(f);};
if("Notification" in window && Notification.permission==="default"){ Notification.requestPermission(); }
function bunyiNotif(){
  try{
    let ctx = new (window.AudioContext || window.webkitAudioContext)();
    if(ctx.state==="suspended") ctx.resume();
    for(let k=0;k<3;k++){
      [0, 0.25].forEach((delay, i)=>{
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = i===0 ? 880 : 1320;
        osc.type = "sine";
        let t = ctx.currentTime + delay + (k*0.7);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.35, t+0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t+0.5);
        osc.start(t); osc.stop(t+0.5);
      });
    }
  }catch(e){ console.log("Suara gagal", e); }
}
function tampilToast(judul, pesan){
  let toast=document.createElement("div");
  toast.style.cssText="position:fixed;right:20px;top:20px;z-index:9999;background:#131124;color:white;padding:16px 18px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:320px;font-family:sans-serif;";
  toast.innerHTML=`<b>⏰ ${judul}</b><div style="font-size:13px;margin-top:6px;opacity:.9">${pesan}</div><button onclick="this.parentElement.remove()" style="margin-top:10px;background:#7c3aed;color:white;border:0;padding:6px 12px;border-radius:8px;cursor:pointer">Oke, Siap!</button>`;
  document.body.appendChild(toast);
  setTimeout(()=>toast.remove(), 10000);
}
// SUARA TEPUK TANGAN - PAS SEMUA TUGAS BERES
function tepukTangan(){
  try{
    let ctx = new (window.AudioContext || window.webkitAudioContext)();
    if(ctx.state==="suspended") ctx.resume();
    for(let i=0;i<14;i++){
      let durasi = 0.12;
      let mulai = ctx.currentTime + i*0.18 + Math.random()*0.05;
      let buffer = ctx.createBuffer(1, ctx.sampleRate*durasi, ctx.sampleRate);
      let data = buffer.getChannelData(0);
      for(let j=0;j<data.length;j++){
        data[j] = (Math.random()*2-1) * (1 - j/data.length);
      }
      let src = ctx.createBufferSource(); src.buffer = buffer;
      let filter = ctx.createBiquadFilter(); filter.type="bandpass"; filter.frequency.value=1200;
      let gain = ctx.createGain(); gain.gain.value=0.6;
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start(mulai);
    }
    [880, 1100, 1320].forEach((freq, idx)=>{
      let o=ctx.createOscillator(), g=ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value=freq; o.type="sine";
      let t=ctx.currentTime + 2.6 + idx*0.15;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t+0.02); g.gain.exponentialRampToValueAtTime(0.001, t+0.5);
      o.start(t); o.stop(t+0.5);
    });
  }catch(e){ console.log("Tepuk gagal", e); }
}
function rayakanSemuaBeres(){
  let emojis=["👏","🎉","🏆","🥳","⭐","🎊","💪"];
  for(let i=0;i<40;i++){
    let c=document.createElement("div");
    c.className="confetti";
    c.textContent=emojis[Math.floor(Math.random()*emojis.length)];
    c.style.left=(Math.random()*95)+"%";
    c.style.top=(Math.random()*30)+"%";
    c.style.fontSize=(20+Math.random()*20)+"px";
    c.style.animationDelay=(Math.random()*0.5)+"s";
    document.body.appendChild(c);
    setTimeout(()=>c.remove(),1800);
  }
  let toast=document.createElement("div");
  toast.style.cssText="position:fixed;left:50%;top:30%;transform:translate(-50%,-50%);z-index:10000;background:#131124;color:white;padding:22px 28px;border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.4);text-align:center;font-family:sans-serif;animation:muncul .5s";
  toast.innerHTML=`<div style="font-size:40px">🏆👏🎉</div><b style="font-size:18px">SEMUA TUGAS BERES!</b><div style="font-size:13px;opacity:.8;margin-top:6px">Kamu keren banget met! Istirahat dulu, kamu layak dapet jajan 😭❤️</div><button onclick="this.parentElement.remove()" style="margin-top:14px;background:#7c3aed;color:white;border:0;padding:8px 18px;border-radius:10px;cursor:pointer;font-weight:700">Siap, Makasih Apresiasinya!</button>`;
  document.body.appendChild(toast);
}
function cekNotifikasi(){
  daftar.list.forEach(t=>{
    if(t.selesai) return;
    let sekarang = Date.now();
    if(t._terakhirBunyi && (sekarang - t._terakhirBunyi) < 60000) return;
    let sisa=t.sisaMenit();
    let batas=t.reminder??30;
    if(sisa<=batas && sisa>=0){
      t._terakhirBunyi = Date.now();
      let label=batas>=1440?"1 hari lagi":batas>=60?(batas/60)+" jam lagi":batas+" menit lagi";
      let pesan=`"${t.judul}" deadline ${t.deadline} jam ${t.jam||"23:59"} (tinggal ${label})`;
      if("Notification" in window && Notification.permission==="granted"){ try{ new Notification("⏰ TenggatKu - Deadline Dekat!", {body: pesan}); }catch(e){} }
      tampilToast("Deadline Dekat!", pesan);
      bunyiNotif();
    }
  });
}
setInterval(cekNotifikasi, 30000);
render();
cekNotifikasi();