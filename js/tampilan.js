// ---------- Kamera ----------
function pandang(x,y,z){
  camera.position.set(x,y,z);
  controls.target.set(0,1.2,0);
  controls.update();
}
$('depan').onclick = () => pandang(0,3,11);
$('atas').onclick = () => pandang(0,14,0.01);

// ---------- Shading ----------
$('shading').onchange = e => scene.traverse(o => {
  if(o.isMesh && o.material.isMeshStandardMaterial){
    o.material.flatShading = e.target.value === 'flat';
    o.material.wireframe = e.target.value === 'wire';
    o.material.needsUpdate = true;
  }
});

// ---------- Tekstur foto anggota ----------
// Foto otomatis: aset/foto1.jpg, aset/foto2.jpg, aset/foto3.jpg
function pasangFoto(i, sumber){
  new THREE.TextureLoader().load(sumber, t => {
    t.minFilter = THREE.LinearFilter;
    // potong bagian tengah agar foto tidak gepeng (rasio 3:4)
    const rasio = t.image.width / t.image.height;
    if(rasio > 0.75){ t.repeat.x = 0.75/rasio; t.offset.x = (1-t.repeat.x)/2; }
    else { t.repeat.y = rasio/0.75; t.offset.y = (1-t.repeat.y)/2; }
    matFoto[i].map = t;
    matFoto[i].needsUpdate = true;
  });
}
[0,1,2].forEach(i => {
  pasangFoto(i, `aset/foto${i+1}.jpg`);
  $('foto'+(i+1)).onchange = e => {
    const file = e.target.files[0];
    if(!file) return;
    const pembaca = new FileReader();
    pembaca.onload = () => pasangFoto(i, pembaca.result);
    pembaca.readAsDataURL(file);
  };
});

function ukuran(){
  const w = wadah.clientWidth, h = wadah.clientHeight;
  renderer.setSize(w,h);
  camera.aspect = w/h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', ukuran);
ukuran(); aturCahaya(); pandang(5,6,10);
renderer.setAnimationLoop(() => renderer.render(scene, camera));
