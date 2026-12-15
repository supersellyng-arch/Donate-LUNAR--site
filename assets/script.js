const STORAGE_KEY='donateLunarCatalog_v1';
const BUY_PUBG='https://t.me/m/Z3YQUFMwZWUy';
const initial={
 categories:[
  {id:'stars',name:'⭐ Telegram Stars'},{id:'steam',name:'🛒 Steam'},{id:'spotify',name:'🎵 Spotify'},{id:'pubg',name:'🎮 PUBG Mobile'},{id:'valorant',name:'💵 VALORANT'},{id:'standoff',name:'🥹 Standoff 2'}
 ],
 products:[
  ...[['13 ⭐','6'],['50 ⭐','18'],['75 ⭐','25'],['100 ⭐','34.5'],['150 ⭐','52'],['200 ⭐','68'],['250 ⭐','82'],['350 ⭐','115'],['500 ⭐','160'],['750 ⭐','245'],['850 ⭐','275'],['1000 ⭐','310'],['2000 ⭐','620'],['3000 ⭐','930'],['5000 ⭐','1550']].map(x=>({id:uid(),category:'stars',name:x[0],price:x[1]+' руб.',link:''})),
  {id:uid(),category:'steam',name:'1 $ пополнения',price:'19 руб.',link:''},
  ...[['1 месяц','51'],['3 месяца','149'],['6 месяцев','260'],['1 год','510']].map(x=>({id:uid(),category:'spotify',name:x[0]+' Spotify (Нигерия)',price:x[1]+' руб.',link:''})),
  ...[['60 UC','19'],['120 UC','38'],['180 UC','57'],['325 UC','90'],['660 UC','183'],['985 UC','270'],['1800 UC','465'],['⭐ Pas LV1–100','240'],['👍 Pas LV1–100','565'],['☝️ Pas LV1–50','120'],['🙂 НПП','23'],['😌 НМЭ','100'],['😎 КМ','60'],['Prime — 1 месяц','19'],['Plus — 1 месяц','180'],['Prime — 3 месяца','56'],['Plus — 3 месяца','543'],['Prime — 6 месяцев','113'],['Plus — 6 месяцев','1085'],['Prime — 1 год','225'],['Plus — 1 год','2160']].map(x=>({id:uid(),category:'pubg',name:x[0],price:x[1]+' руб.',link:BUY_PUBG})),
  ...[['240 VP','70'],['475 VP','110'],['950 + 50 VP','205'],['1430 + 90 VP','320'],['1905 + 145 VP','420']].map(x=>({id:uid(),category:'valorant',name:x[0],price:x[1]+' руб.',link:''})),
  ...[['100 G','32'],['200 G','64'],['300 G','96'],['1000 G','230'],['3000 G','485'],['GOLD PASS','160'],['GOLD PASS + lvl','230']].map(x=>({id:uid(),category:'standoff',name:x[0],price:x[1]+' руб.',link:''}))
 ]
};
function uid(){return Math.random().toString(36).slice(2,10)}
let data;try{data=JSON.parse(localStorage.getItem(STORAGE_KEY))||initial}catch(e){data=initial}
let active='all',editing=null,isAdmin=false;
const $=id=>document.getElementById(id);
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));render()}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 $('tabs').innerHTML=[{id:'all',name:'Все товары'},...data.categories].map(c=>`<button class="tab ${active===c.id?'active':''}" data-tab="${esc(c.id)}">${esc(c.name)}</button>`).join('');
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{active=b.dataset.tab;render()});
 const q=$('search').value.trim().toLowerCase();
 const visible=data.products.filter(p=>(active==='all'||p.category===active)&&(!q||(p.name+' '+p.price+' '+(data.categories.find(c=>c.id===p.category)?.name||'')).toLowerCase().includes(q)));
 $('products').innerHTML=visible.length?visible.map(p=>`<article class="card"><div class="photo">${p.image?`<img src="${p.image}" alt="${esc(p.name)}">`:'☾'}</div><div class="card-body"><h3>${esc(p.name)}</h3>${p.desc?`<div class="muted">${esc(p.desc)}</div>`:''}<div class="price">${esc(p.price||'Цена по запросу')}</div>${p.link?`<a class="buy" href="${esc(p.link)}" target="_blank" rel="noopener">Купить ↗</a>`:`<span class="muted">Для заказа свяжитесь с продавцом</span>`}</div></article>`).join(''):'<div class="empty" style="grid-column:1/-1">Ничего не найдено. Попробуйте изменить поиск или категорию.</div>';
 $('count').textContent=visible.length+' товаров';$('catalogTitle').textContent=active==='all'?'Каталог товаров':(data.categories.find(c=>c.id===active)?.name||'Каталог товаров');
 $('pCat').innerHTML=data.categories.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
 $('adminCats').innerHTML=data.categories.map(c=>`<div class="admin-row"><strong>${esc(c.name)}</strong><div class="admin-actions"><button class="danger small" onclick="deleteCat('${c.id}')">Удалить</button></div></div>`).join('')||'<span class="muted">Категорий пока нет.</span>';
 $('adminProducts').innerHTML=data.products.map(p=>`<div class="admin-row"><div><strong>${esc(p.name)}</strong><div class="muted">${esc(p.price)} · ${esc(data.categories.find(c=>c.id===p.category)?.name||'Без категории')}</div></div><div class="admin-actions"><button class="secondary small" onclick="editProduct('${p.id}')">Изменить</button><button class="danger small" onclick="deleteProduct('${p.id}')">Удалить</button></div></div>`).join('')||'<span class="muted">Товаров пока нет.</span>';
}
$('year').textContent=new Date().getFullYear();$('search').addEventListener('input',render);
$('adminOpen').onclick=()=>{$('loginModal').classList.add('show');$('adminPass').focus()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).classList.remove('show'));
function login(){if($('adminPass').value=== (localStorage.getItem('donateLunarAdminPass')||'lunar2026')){$('loginModal').classList.remove('show');$('adminModal').classList.add('show');$('loginError').style.display='none';$('adminPass').value='';isAdmin=true;render()}else $('loginError').style.display='block'}
$('loginBtn').onclick=login;$('adminPass').addEventListener('keydown',e=>{if(e.key==='Enter')login()});
$('logoutBtn').onclick=()=>{$('adminModal').classList.remove('show');isAdmin=false};
$('addCat').onclick=()=>{const name=$('catName').value.trim();if(!name)return alert('Введите название категории');data.categories.push({id:uid(),name});$('catName').value='';save()};
window.deleteCat=id=>{if(data.products.some(p=>p.category===id))return alert('Сначала удалите или перенесите товары из этой категории.');if(confirm('Удалить категорию?')){data.categories=data.categories.filter(c=>c.id!==id);if(active===id)active='all';save()}};
function resetForm(){$('pName').value='';$('pPrice').value='';$('pLink').value='';$('pDesc').value='';$('pImage').value='';editing=null;$('saveProduct').textContent='＋ Добавить товар';$('cancelEdit').style.display='none'}
$('cancelEdit').onclick=resetForm;
$('saveProduct').onclick=async()=>{
 const name=$('pName').value.trim(),price=$('pPrice').value.trim(),category=$('pCat').value;
 if(!name||!category)return alert('Укажите название товара и категорию');
 let image='';
 const file=$('pImage').files[0];
 if(file){if(file.size>1200000)return alert('Фото слишком большое. Выберите изображение до 1,2 МБ.');image=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
 const old=data.products.find(p=>p.id===editing);
 const product={id:editing||uid(),category,name,price:price||'Цена по запросу',link:$('pLink').value.trim(),desc:$('pDesc').value.trim(),image:image||(old?.image||'')};
 if(editing)data.products=data.products.map(p=>p.id===editing?product:p);else data.products.push(product);
 resetForm();save();
};
window.editProduct=id=>{const p=data.products.find(x=>x.id===id);if(!p)return;editing=id;$('pName').value=p.name;$('pPrice').value=p.price;$('pLink').value=p.link||'';$('pDesc').value=p.desc||'';$('pCat').value=p.category;$('saveProduct').textContent='Сохранить изменения';$('cancelEdit').style.display='inline-block';$('adminModal').querySelector('.modal').scrollTo({top:0,behavior:'smooth'})};
window.deleteProduct=id=>{if(confirm('Удалить товар?')){data.products=data.products.filter(p=>p.id!==id);save()}};
$('exportData').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='donate-lunar-catalog.json';a.click();URL.revokeObjectURL(a.href)};
$('importData').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.categories)||!Array.isArray(d.products))throw 0;data=d;save();alert('Каталог импортирован')}catch(_){alert('Не удалось прочитать файл каталога')}e.target.value=''};
render();
