// ---------- Pilih dan transformasi ----------
benda.forEach((b,i) => $('pilih').add(new Option(b.name, i)));
const kotakPilih = new THREE.BoxHelper(benda[0], 0xffb000);
scene.add(kotakPilih);
let aktif = benda[0];
function pilih(b){
  aktif = b;
  $('pilih').value = benda.indexOf(b);
  kotakPilih.setFromObject(b);
}
$('pilih').onchange = e => pilih(benda[e.target.value]);

const aksi = {
  'x-':b=>b.position.x-=0.2, 'x+':b=>b.position.x+=0.2,
  'z-':b=>b.position.z-=0.2, 'z+':b=>b.position.z+=0.2,
  'y-':b=>b.position.y-=0.1, 'y+':b=>b.position.y+=0.1,
  'r-':b=>b.rotation.y+=Math.PI/12, 'r+':b=>b.rotation.y-=Math.PI/12,
  's+':b=>b.scale.multiplyScalar(1.1), 's-':b=>b.scale.multiplyScalar(0.9),
  reset:b=>{ b.position.copy(b.userData.awal.p); b.rotation.y=b.userData.awal.r; b.scale.set(1,1,1); }
};
document.querySelectorAll('[data-a]').forEach(t =>
  t.onclick = () => { aksi[t.dataset.a](aktif); kotakPilih.update(); });

// Seret benda dengan mouse
const sinar = new THREE.Raycaster(), mouse = new THREE.Vector2();
const bidang = new THREE.Plane(new THREE.Vector3(0,1,0)), kena = new THREE.Vector3(), selisih = new THREE.Vector3();
let diseret = null;
function arahkan(e){
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1);
  sinar.setFromCamera(mouse, camera);
}
// capture=true agar berjalan sebelum OrbitControls
wadah.addEventListener('pointerdown', e => {
  arahkan(e);
  const hit = sinar.intersectObjects(benda, true)[0];
  if(!hit) return;
  let o = hit.object;
  while(!benda.includes(o)) o = o.parent;
  pilih(o);
  bidang.constant = -hit.point.y;
  selisih.copy(o.position).sub(hit.point);
  diseret = o;
  controls.enabled = false;
}, true);
window.addEventListener('pointermove', e => {
  if(!diseret) return;
  arahkan(e);
  if(sinar.ray.intersectPlane(bidang, kena)){
    diseret.position.x = THREE.MathUtils.clamp(kena.x+selisih.x, -5.7, 5.7);
    diseret.position.z = THREE.MathUtils.clamp(kena.z+selisih.z, -4.4, 4.4);
    kotakPilih.update();
  }
});
window.addEventListener('pointerup', () => { diseret = null; controls.enabled = true; });

