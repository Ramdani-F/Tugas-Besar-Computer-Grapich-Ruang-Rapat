// ---------- Cahaya ----------
const ambient = new THREE.AmbientLight(0xffffff, 0.5);
const matahari = new THREE.DirectionalLight(0xffffff, 0.6);
matahari.position.set(4,8,6);
const titik = new THREE.PointLight(0xfff1d6, 0.6, 15);
titik.position.y = -0.3;
titik.castShadow = true;
lampu.add(titik);
scene.add(ambient, matahari);

let malam = false;
function aturCahaya(){
  const i = +$('intensitas').value;
  ambient.intensity = i * (malam ? 0.12 : 0.5);
  matahari.intensity = i * (malam ? 0.08 : 0.6);
  titik.intensity = i * (malam ? 1.3 : 0.5);
  ambient.color.set(malam ? 0x8fa8ff : 0xffffff);
  titik.color.set($('warna').value);
  matBola.color.set($('warna').value);
  scene.background = new THREE.Color(malam ? 0x0a1022 : 0xbfe0ee);
}
$('intensitas').oninput = $('warna').oninput = aturCahaya;
$('mode').onclick = () => {
  malam = !malam;
  $('mode').textContent = malam ? 'Mode siang' : 'Mode malam';
  aturCahaya();
};

