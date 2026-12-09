const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
const $=id=>document.getElementById(id);

// tabs
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+b.dataset.t));
});

// ---- Cari magang (data contoh) ----
const JOBS=[
 {t:'Magang Analis Kebijakan Ekonomi',o:'Instansi pemerintah (contoh)',k:'Jakarta',m:'Kebijakan publik',g:2500000,s:[5,6,7,8],d:'3 bulan'},
 {t:'Magang Riset dan Data Ekonomi',o:'Lembaga riset (contoh)',k:'Remote',m:'Riset dan data',g:1500000,s:[5,6,7,8],d:'4 bulan'},
 {t:'Magang Operasional Perbankan',o:'Bank (contoh)',k:'Surabaya',m:'Perbankan',g:3000000,s:[6,7,8],d:'6 bulan'},
 {t:'Magang Pemasaran Digital',o:'Startup lokal (contoh)',k:'Malang',m:'Pemasaran',g:1000000,s:[5,6,7,8],d:'3 bulan'},
 {t:'Magang Staf Perencanaan Daerah',o:'Pemerintah daerah (contoh)',k:'Malang',m:'Kebijakan publik',g:0,s:[6,7,8],d:'3 bulan'},
 {t:'Magang Analis Kredit',o:'Lembaga keuangan (contoh)',k:'Jakarta',m:'Perbankan',g:3500000,s:[7,8],d:'6 bulan'},
 {t:'Magang Data Analyst',o:'Perusahaan teknologi (contoh)',k:'Remote',m:'Riset dan data',g:2000000,s:[6,7,8],d:'4 bulan'},
 {t:'Magang Komunikasi dan Humas',o:'Organisasi nirlaba (contoh)',k:'Surabaya',m:'Pemasaran',g:0,s:[5,6,7],d:'3 bulan'}
];
function renderJobs(){
  const sem=+$('f-sem').value,minat=$('f-minat').value,kota=$('f-kota').value,gaji=+$('f-gaji').value;
  const rows=JOBS.filter(j=>(!kota||j.k===kota)&&j.g>=gaji).map(j=>{
    let sc=30;
    if(j.s.includes(sem))sc+=25;
    if(!minat||j.m===minat)sc+=30;
    if(j.g>0)sc+=10;
    if(j.k==='Remote')sc+=5;
    return{...j,sc:Math.min(sc,100)};
  }).sort((a,b)=>b.sc-a.sc);
  $('list').innerHTML=rows.length?rows.map(j=>`<div class="job"><div><h4>${j.t}</h4><p>${j.o}</p><div class="meta"><span>${j.k}</span><span>${j.m}</span><span>${j.g?rp(j.g)+'/bln':'Tidak dibayar'}</span><span>${j.d}</span></div></div><div class="score"><b>${j.sc}</b><small>skor cocok</small></div></div>`).join(''):'<p class="empty">Tidak ada lowongan contoh yang cocok dengan filter.</p>';
}
['f-sem','f-minat','f-kota','f-gaji'].forEach(i=>$(i).onchange=renderJobs);renderJobs();

// ---- Destination Intelligence (estimasi ilustrasi) ----
const CITY={Malang:{kos:900000,makan:1300000,trans:350000,lain:400000},Jakarta:{kos:1800000,makan:1700000,trans:700000,lain:600000},Surabaya:{kos:1200000,makan:1400000,trans:450000,lain:450000},Bandung:{kos:1100000,makan:1350000,trans:400000,lain:420000},Yogyakarta:{kos:800000,makan:1200000,trans:300000,lain:380000}};
function renderKota(){
  const c=CITY[$('k-kota').value],g=+$('k-gaji').value,rumah=$('k-tipe').value==='rumah';
  const kos=rumah?0:c.kos,tot=kos+c.makan+c.trans+c.lain,sel=g-tot;
  $('k-out').innerHTML=`<div class="rows"><div class="r"><span>Kos</span><b>${rp(kos)}</b></div><div class="r"><span>Makan</span><b>${rp(c.makan)}</b></div><div class="r"><span>Transportasi</span><b>${rp(c.trans)}</b></div><div class="r"><span>Lain-lain</span><b>${rp(c.lain)}</b></div><div class="r t"><span>Estimasi biaya hidup</span><b>${rp(tot)}</b></div></div>
  <div class="verdict ${sel<0?'bad':'ok'}"><span>${sel<0?'Defisit per bulan':'Sisa per bulan'}</span><b>${rp(Math.abs(sel))}</b><p>${sel<0?'Uang saku belum menutup biaya hidup di kota ini. Pertimbangkan kota lain, tinggal bersama keluarga, atau program yang memberi tunjangan lebih besar.':'Uang saku menutup estimasi biaya hidup. Sisa dapat menjadi dana cadangan.'}</p></div>`;
}
['k-kota','k-gaji','k-tipe'].forEach(i=>$(i).oninput=renderKota);renderKota();

// ---- Roadmap ----
const STEPS=[['Tentukan 2 bidang minat','Pilih bidang dan jenis instansi yang dituju.'],['Perbarui CV satu halaman','Fokus pada hasil, bukan daftar tugas.'],['Siapkan portofolio atau contoh karya','Tugas kuliah, riset, atau proyek organisasi.'],['Cek biaya hidup kota tujuan','Bandingkan uang saku dengan biaya kos, makan, transportasi.'],['Daftar ke 10 lowongan','Catat tenggat dan status tiap lamaran.'],['Latihan wawancara','Siapkan cerita singkat dan pertanyaan balik.'],['Urus surat pengantar kampus','Tanyakan syarat administrasi ke prodi atau career center.'],['Evaluasi dan tindak lanjut','Catat umpan balik, perbaiki, lalu kirim lamaran berikutnya.']];
let done={};try{done=JSON.parse(localStorage.getItem('iw-road')||'{}')}catch(e){}
function renderRoad(){
  $('road').innerHTML=STEPS.map((s,i)=>`<li class="${done[i]?'done':''}"><label><input type="checkbox" data-i="${i}" ${done[i]?'checked':''}><span><b>${s[0]}</b><small>${s[1]}</small></span></label></li>`).join('');
  const n=Object.values(done).filter(Boolean).length,p=Math.round(n/STEPS.length*100);
  $('r-pct').textContent=p+'%';$('r-bar').style.width=p+'%';
  document.querySelectorAll('#road input').forEach(c=>c.onchange=()=>{done[c.dataset.i]=c.checked;try{localStorage.setItem('iw-road',JSON.stringify(done))}catch(e){}renderRoad()});
}
renderRoad();

// ---- Unit economics (meniru sheet Unit Economics, Base) ----
const VAR=2783;
function renderUE(){
  const price=+$('s-price').value,promo=+$('s-promo').value/100,churn=+$('s-churn').value/100,cac=+$('s-cac').value;
  $('v-price').textContent=rp(price);$('v-promo').textContent=Math.round(promo*100)+'%';$('v-churn').textContent=Math.round(churn*100)+'%';$('v-cac').textContent=rp(cac);
  const contrib=price*(1-promo)-VAR,ltv=contrib/churn,ratio=ltv/cac,pay=cac/contrib;
  $('o-contrib').textContent=rp(contrib);$('o-ltv').textContent=rp(ltv);$('o-ratio').textContent=ratio.toFixed(2).replace('.',',')+'x';$('o-pay').textContent=pay.toFixed(1).replace('.',',')+' bulan';
  $('o-verdict').textContent=ratio>=3?'Di atas ambang sehat umum (3x)':ratio>=1?'Menutup biaya, tetapi di bawah ambang 3x':'Di bawah 1x: akuisisi belum balik modal';
}
['s-price','s-promo','s-churn','s-cac'].forEach(i=>$(i).oninput=renderUE);
$('ue-reset').onclick=()=>{$('s-price').value=29000;$('s-promo').value=10;$('s-churn').value=12;$('s-cac').value=202757;renderUE()};
renderUE();
