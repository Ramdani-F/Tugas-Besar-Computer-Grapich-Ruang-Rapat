const wadah = document.getElementById('view');
const $ = id => document.getElementById(id);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.shadowMap.enabled = true;
wadah.appendChild(renderer.domElement);
const controls = new THREE.OrbitControls(camera, renderer.domElement);

// ---------- Tekstur buatan dengan canvas ----------
function tekstur(w, h, gambar){
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  gambar(c.getContext('2d'), w, h);
  return new THREE.CanvasTexture(c);
}
const kayu = tekstur(512, 512, (g,w,h)=>{
  g.fillStyle = '#8a5a35'; g.fillRect(0,0,w,h);
  for(let i=0;i<120;i++){
    g.strokeStyle = `rgba(50,25,10,${Math.random()*0.4})`;
    g.beginPath(); const y = Math.random()*h;
    g.moveTo(0,y); g.bezierCurveTo(w/3,y+12,w*2/3,y-12,w,y); g.stroke();
  }
});
const karpet = tekstur(256, 256, (g,w,h)=>{
  g.fillStyle = '#566b70'; g.fillRect(0,0,w,h);
  for(let i=0;i<4000;i++){
    g.fillStyle = Math.random()<0.5 ? '#4b5f64' : '#63787d';
    g.fillRect(Math.random()*w, Math.random()*h, 2, 2);
  }
});
karpet.wrapS = karpet.wrapT = THREE.RepeatWrapping;
karpet.repeat.set(4,3);

// ---------- Fungsi pembantu ----------
const bahan = (warna, opsi={}) => new THREE.MeshStandardMaterial({color:warna, roughness:0.7, ...opsi});
function mesh(geo, mat, x, y, z, induk){
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x,y,z);
  m.castShadow = m.receiveShadow = true;
  induk.add(m);
  return m;
}
const kotak = (w,h,d,mat,x,y,z,induk) => mesh(new THREE.BoxGeometry(w,h,d), mat, x,y,z, induk);
const silinder = (a,b,h,mat,x,y,z,induk) => mesh(new THREE.CylinderGeometry(a,b,h,24), mat, x,y,z, induk);

const benda = [];
function buatBenda(nama, x, y, z, rot=0){
  const g = new THREE.Group();
  g.name = nama;
  g.position.set(x,y,z);
  g.rotation.y = rot;
  g.userData.awal = {p:g.position.clone(), r:rot};
  scene.add(g); benda.push(g);
  return g;
}

// ---------- Lantai dan dinding ----------
kotak(12, 0.2, 9, bahan(0xffffff,{map:karpet}), 0,-0.1,0, scene);
const dinding = bahan(0xd9dfdc);
kotak(12, 4, 0.2, dinding, 0,2,-4.6, scene);
kotak(0.2, 4, 9, dinding, -6.1,2,0, scene);
kotak(0.2, 4, 9, dinding, 6.1,2,0, scene);

// ---------- Benda-benda ----------
const matKayu = bahan(0xffffff,{map:kayu, roughness:0.45});
const hitam = bahan(0x222629), logam = bahan(0x9aa3a8,{metalness:0.6, roughness:0.35});

const meja = buatBenda('Meja rapat', 0,0,0);
kotak(5, 0.15, 2, matKayu, 0,1,0, meja);
[-1.8,1.8].forEach(x => kotak(0.25, 0.95, 1.4, hitam, x,0.47,0, meja));

function kursi(nama, x, z, rot){
  const k = buatBenda(nama, x,0,z, rot);
  const kain = bahan(0x1f4e79);
  kotak(0.7,0.12,0.7, kain, 0,0.6,0, k);
  kotak(0.7,0.8,0.1, kain, 0,1.1,0.32, k);
  silinder(0.06,0.06,0.5, logam, 0,0.3,0, k);
  silinder(0.35,0.4,0.08, hitam, 0,0.04,0, k);
}
let n = 1;
[-1.6,0,1.6].forEach(x => { kursi('Kursi '+n++, x,-1.5, Math.PI); kursi('Kursi '+n++, x,1.5, 0); });
kursi('Kursi pimpinan', -3.2,0, -Math.PI/2);

const laptop = buatBenda('Laptop', 0.8,1.08,0.3);
kotak(0.6,0.04,0.42, logam, 0,0.02,0, laptop);
const layarLaptop = kotak(0.6,0.4,0.03, hitam, 0,0.22,-0.23, laptop);
layarLaptop.rotation.x = -0.2;

const lemari = buatBenda('Lemari arsip', 5.4,0,-2.5, -Math.PI/2);
kotak(1.8,2.4,0.7, matKayu, 0,1.2,0, lemari);
[-0.12,0.12].forEach(x => kotak(0.05,0.4,0.05, logam, x,1.2,0.38, lemari));

const tanaman = buatBenda('Tanaman', -5.2,0,-3.7);
silinder(0.35,0.25,0.6, bahan(0xb5643c), 0,0.3,0, tanaman);
[[0,1.2,0,0.5],[0.25,0.95,0.1,0.3],[-0.2,1.55,0,0.35]].forEach(([x,y,z,r]) =>
  mesh(new THREE.SphereGeometry(r,16,12), bahan(0x3f7d4a), x,y,z, tanaman));

const papan = buatBenda('Layar presentasi', -1.6,2.3,-4.4);
kotak(3.2,1.8,0.08, hitam, 0,0,0, papan);
const slide = tekstur(640, 360, (g,w,h)=>{
  g.fillStyle = '#fff'; g.fillRect(0,0,w,h);
  g.fillStyle = '#17333a'; g.font = 'bold 46px sans-serif'; g.fillText('Agenda Rapat', 40, 80);
  g.font = '32px sans-serif';
  ['1. Pembukaan','2. Laporan proyek','3. Diskusi','4. Penutup'].forEach((t,i)=>g.fillText(t,40,155+i*55));
});
mesh(new THREE.PlaneGeometry(3,1.6875), new THREE.MeshBasicMaterial({map:slide}), 0,0,0.05, papan);

// Bingkai foto anggota (ganti nama di sini)
const namaAnggota = ['Fajar Junawar', 'Fachri Ramdani F', 'Arvianita'];
const matFoto = namaAnggota.map((nama, i) => {
  const x = 1 + i*1.4;
  const bingkai = buatBenda('Foto ' + nama, x, 2.3, -4.4);
  kotak(1.15, 1.6, 0.08, matKayu, 0,0,0, bingkai);
  const mat = new THREE.MeshBasicMaterial({map: tekstur(300,400,(g,w,h)=>{
    g.fillStyle = '#e7b75f'; g.fillRect(0,0,w,h);
    g.fillStyle = '#17333a'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center';
    g.fillText('Foto ' + (i+1), w/2, h/2);
  })});
  mesh(new THREE.PlaneGeometry(0.99, 1.32), mat, 0,0.07,0.05, bingkai);
  const label = tekstur(256,40,(g,w,h)=>{
    g.fillStyle = '#fff'; g.fillRect(0,0,w,h);
    g.fillStyle = '#17333a'; g.font = '24px sans-serif'; g.textAlign = 'center';
    g.fillText(nama, w/2, 29, w-10);
  });
  mesh(new THREE.PlaneGeometry(0.99,0.155), new THREE.MeshBasicMaterial({map:label}), 0,-0.69,0.05, bingkai);
  return mat;
});

const lampu = buatBenda('Lampu gantung', 0,3.3,0);
silinder(0.02,0.02,0.7, hitam, 0,0.45,0, lampu);
silinder(0.2,0.6,0.35, bahan(0x2b2f31,{side:THREE.DoubleSide}), 0,0,0, lampu);
const matBola = new THREE.MeshBasicMaterial({color:0xfff1d6});
mesh(new THREE.SphereGeometry(0.18,16,12), matBola, 0,-0.14,0, lampu).castShadow = false;

