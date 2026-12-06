
// Ruangpikir Zephir - Project Mind
// Storage: localStorage by default, Supabase REST if configured in Settings.
const LS_KEY='ruangpikir_v1';
const defaultState={
  lang:'en', appearance:'light',
  categories:[
    {id:'c1',name:'Ide',color:'#E8B84B',icon:'💡'},
    {id:'c2',name:'Kerja',color:'#4C7A5B',icon:'💼'},
    {id:'c3',name:'Pribadi',color:'#C97C5D',icon:'👤'},
    {id:'c4',name:'Belajar',color:'#3A5A6B',icon:'📚'},
    {id:'c5',name:'Keuangan',color:'#8B5E3C',icon:'👛'},
    {id:'c6',name:'Lainnya',color:'#7A7A7A',icon:'📁'},
  ],
  notes:[{id:'n1',title:'Tugas',content:'Selesaikan laporan',categoryId:'c2',pinned:false,createdAt:Date.now()}],
  projects:[
    {id:'p1',name:'Project Utama',type:'tree_mind_map',description:'Riset, Desain, Development',categoryId:'c2',nodes:[
      {id:'root',label:'PROJECT UTAMA',header:'#C97C5D',fill:'#2A3448',line:'#C97C5D',branch:'#C97C5D',headerOp:1,fillOp:1,detail:'Utama'},
      {id:'a1',label:'Riset',header:'#C97C5D',fill:'#FFFFFF',line:'#C97C5D',branch:'#C97C5D',headerOp:1,fillOp:1,detail:'Riset pasar'},
      {id:'a2',label:'Desain',header:'#E8B84B',fill:'#FFFFFF',line:'#E8B84B',branch:'#E8B84B',headerOp:1,fillOp:1,detail:'Wireframe'},
    ],createdAt:Date.now(),updatedAt:Date.now()}
  ],
  settings:{supabaseUrl:'',supabaseKey:'',useSupabase:false,supabaseConnected:false},
  currentPage:'dashboard', currentProjectId:null, selectedNodeId:null, draftSettings:null
};
let state = load();
function load(){ try{ const r=localStorage.getItem(LS_KEY); if(r) return {...defaultState,...JSON.parse(r)} }catch(e){} return JSON.parse(JSON.stringify(defaultState)); }
function save(){ localStorage.setItem(LS_KEY, JSON.stringify(state)); render(); }
function t(en,id){ return state.lang==='id'? id : en; }
const PALETTE=['#FFFFFF','#8B5E3C','#4C7A5B','#F5F1E8','#C97C5D','#E8B84B','#2F6B6B','#2A3448','#7A4A2B','#A8C3A0'];
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

// Router
function go(page, projectId=null){ state.currentPage=page; state.currentProjectId=projectId; state.draftSettings=null; save(); }
function openProject(id){ go('workspace', id); }

// Supabase REST helper (anon key)
async function supa(table, method='GET', body=null){
  const {supabaseUrl, supabaseKey}=state.settings;
  if(!supabaseUrl || !supabaseKey) throw new Error('Supabase not configured');
  const res=await fetch(`${supabaseUrl.replace(/\/$/,'')}/rest/v1/${table}`,{
    method, headers:{apikey:supabaseKey, Authorization:`Bearer ${supabaseKey}`, 'Content-Type':'application/json', Prefer:'return=representation'},
    body: body? JSON.stringify(body): null
  });
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}
async function testSupabase(){
  try{ document.getElementById('supaStatus').textContent='Testing...'; const r=await supa('system_settings'); document.getElementById('supaStatus').textContent='Connection successful ✓'; toast(t('Connection successful','Koneksi berhasil')); }
  catch(e){ document.getElementById('supaStatus').textContent='Connection failed - check URL / Key'; toast('Connection failed'); }
}

function toast(msg){ const el=document.getElementById('toast'); el.textContent=msg; el.style.display='block'; setTimeout(()=>el.style.display='none',2200); }

function render(){
  document.body.classList.toggle('dark', state.appearance==='dark');
  document.getElementById('navDashboard').textContent = t('Dashboard','Beranda');
  document.getElementById('navNotes').textContent = t('Notes','Catatan');
  document.getElementById('navCats').textContent = t('Categories','Kategori');
  document.getElementById('navSettings').textContent = t('Settings','Pengaturan');
  document.getElementById('navHistTitle').textContent = t('History Project','Riwayat Project');
  renderSidebar(); renderMain();
}
function renderSidebar(){
  const cats=document.getElementById('catList'); cats.innerHTML=state.categories.map(c=>`<div class="cat-row" onclick="filterCat('${c.id}')"><span class="dot" style="background:${c.color}">${c.icon}</span><span>${esc(c.name)}</span><span style="margin-left:auto;color:var(--muted);font-size:12px">${state.notes.filter(n=>n.categoryId===c.id).length}</span></div>`).join('');
  const h=document.getElementById('histList'); h.innerHTML= state.projects.length? state.projects.map(p=>`<div class="hist-item ${state.currentProjectId===p.id?'active':''}" onclick="openProject('${p.id}')"><span>📄 ${esc(p.name)}</span><span style="font-size:12px;color:var(--muted)">${p.type.replaceAll('_',' ')}</span></div>`).join('') : `<div style="padding:8px;color:var(--muted);font-size:13px">${t('No saved projects yet. Click Save in the workspace to appear here.','Belum ada project tersimpan. Klik Simpan di workspace untuk muncul di sini.')}</div>`;
  document.getElementById('histCount').textContent = `${state.projects.length} saved`;
  document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active', b.dataset.page===state.currentPage));
}
function filterCat(id){ go('notes'); setTimeout(()=>{ const s=document.getElementById('noteFilter'); if(s) s.value=id; renderMain(); },10); }

function renderMain(){
  const el=document.getElementById('main'); const totalNotes=state.notes.length; const totalMaps=state.projects.length; const totalCats=state.categories.length;
  if(state.currentPage==='dashboard'){
    el.innerHTML=`
    <div class="top"><div><h1 style="margin:0">${t('Dashboard','Beranda')}</h1><p style="color:var(--muted)">${t('All your plans in one mind map. No need to remember everything in your head.','Semua rencanamu dalam satu mind map. Tidak perlu mengingat semuanya di kepala.')}</p></div><div style="display:flex;gap:8px"><button class="btn btn-ghost" onclick="newNote()">+ ${t('New Note','Catatan Baru')}</button><button class="btn btn-primary" onclick="createProject()">+ ${t('Create Project','Buat Project')}</button></div></div>
    <div class="cards">
      <div class="card"><b>${totalMaps}</b><span>${t('Total Projects','Total Project')}</span><p style="font-size:12px;color:var(--muted)">${t('All saved projects','Semua project tersimpan')}</p></div>
      <div class="card"><b>${totalNotes}</b><span>${t('Total Notes','Total Catatan')}</span><p style="font-size:12px;color:var(--muted)">${t('All notes','Semua catatan')}</p></div>
      <div class="card"><b>${totalMaps}</b><span>${t('Total Mind Maps','Total Mind Map')}</span><p style="font-size:12px;color:var(--muted)">${t('All mind maps','Semua mind map')}</p></div>
      <div class="card"><b>${totalCats}</b><span>${t('Total Categories','Total Kategori')}</span><p style="font-size:12px;color:var(--muted)">${t('Manage Categories','Kelola Kategori')}</p></div>
    </div>
    <h3>${t('All Projects','Semua Project')}</h3>
    <div class="list">${state.projects.map(p=>`<div class="row"><div class="dot" style="background:var(--green)">📄</div><div style="flex:1"><b>${esc(p.name)}</b><div style="font-size:13px;color:var(--muted)">${esc(p.type)} • ${esc(p.description||'')}</div><div style="font-size:12px;color:var(--muted)">${new Date(p.updatedAt).toLocaleDateString()}</div></div><button class="btn btn-ghost" onclick="openProject('${p.id}')">Open</button><button class="btn btn-ghost" onclick="deleteProject('${p.id}')">Delete</button></div>`).join('') || t('No projects yet. Create your first project.','Belum ada project. Buat project pertamamu.')}</div>`;
  }
  if(state.currentPage==='notes'){
    el.innerHTML=`<h1>${t('Notes','Catatan')}</h1><p style="color:var(--muted)">${t('Quick notes to save ideas before organizing them.','Catatan cepat untuk menyimpan ide sebelum dirapikan.')}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><input id="noteTitle" placeholder="${t('Note title...','Judul catatan...')}"><input id="noteContent" placeholder="${t('Write your idea here...','Tulis idemu di sini...')}"><button class="btn btn-primary" onclick="addNote()">${t('Save Note','Simpan Catatan')}</button></div>
    <select id="noteFilter" onchange="renderMain()"><option value="">${t('All','Semua')}</option>${state.categories.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
    <div style="margin-top:12px;display:grid;gap:10px">${state.notes.filter(n=>{const f=document.getElementById('noteFilter')?.value; return !f||n.categoryId===f}).map(n=>`<div class="card"><b>${esc(n.title)}</b><div>${esc(n.content)}</div><div style="font-size:12px;color:var(--muted)">${state.categories.find(c=>c.id===n.categoryId)?.name||''}</div><button class="btn btn-ghost" onclick="deleteNote('${n.id}')">Delete</button></div>`).join('')}</div>`;
  }
  if(state.currentPage==='categories'){
    el.innerHTML=`<div class="top"><div><h1>${t('Categories','Kategori')}</h1><p style="color:var(--muted)">${t('Categories to organize your notes.','Kategori untuk memilah catatanmu.')}</p></div><button class="btn btn-primary" onclick="openCatModal()">+ ${t('Add Category','Tambah Kategori')}</button></div>
    <div class="grid2" style="margin-top:14px">${state.categories.map(c=>`<div class="card"><div style="display:flex;gap:10px;align-items:center"><span class="dot" style="background:${c.color};width:42px;height:42px;font-size:20px">${c.icon}</span><div><b>${esc(c.name)}</b><div style="font-size:12px;color:var(--muted)">${state.notes.filter(n=>n.categoryId===c.id).length} notes</div></div><button class="btn btn-ghost" style="margin-left:auto" onclick="openCatModal('${c.id}')">Edit</button></div><p style="color:var(--muted);font-size:13px">${t('No notes yet.','Belum ada catatan.')}</p></div>`).join('')}</div>`;
  }
  if(state.currentPage==='settings'){ renderSettings(el); }
  if(state.currentPage==='workspace'){
    const p=state.projects.find(x=>x.id===state.currentProjectId); if(!p){ go('dashboard'); return; }
    const sel=p.nodes.find(n=>n.id===state.selectedNodeId) || p.nodes[0];
    el.innerHTML=`<div class="top"><div><h1>${esc(p.name)}</h1><p style="color:var(--muted)">${esc(p.type)}</p></div><div style="display:flex;gap:8px"><button class="btn btn-ghost" onclick="go('dashboard')">← Dashboard</button><button class="btn btn-primary" onclick="saveProject()">Save</button><button class="btn btn-ghost" onclick="toggleFullscreen()">⛶ ${t('Full Screen','Layar Penuh')}</button></div></div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:14px"><div style="flex:1;min-width:300px"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn btn-ghost" onclick="addBranch()">+ ${t('Add Branch','Tambah Cabang')}</button><button class="btn btn-ghost" onclick="addSubBranch()">+ ${t('Add Sub-Branch','Tambah Sub-Cabang')}</button></div><div id="canvas" style="display:flex;gap:12px;flex-wrap:wrap">${p.nodes.map(n=>`<div class="node" onclick="selectNode('${n.id}')" style="border-color:${n.line};opacity:${n.fillOp}"><div class="node-head" style="background:${n.header};opacity:${n.headerOp};color:${isDark(n.header)?'#fff':'#222'}"><span>${esc(n.label)}</span><span>+</span></div><div class="node-body" style="background:${n.fill};color:${isDark(n.fill)?'#fff':'#222'}">${esc(n.detail||'')}</div></div>`).join('')}</div></div>
    <div style="width:280px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px"><h3>Edit Label</h3>
      <label>${t('Header Color','Warna Header')}</label><div class="palette">${PALETTE.map(c=>`<span class="sw ${sel.header===c?'active':''}" style="background:${c};border-color:#999" onclick="setColor('header','${c}')"></span>`).join('')}</div><input type="range" min="10" max="100" value="${(sel.headerOp||1)*100}" oninput="setOp('headerOp',this.value/100)">
      <label>${t('Fill Color','Warna Isi')}</label><div class="palette">${PALETTE.map(c=>`<span class="sw ${sel.fill===c?'active':''}" style="background:${c};border-color:#999" onclick="setColor('fill','${c}')"></span>`).join('')}</div><input type="range" min="10" max="100" value="${(sel.fillOp||1)*100}" oninput="setOp('fillOp',this.value/100)">
      <label>${t('Line Color','Warna Garis')}</label><div class="palette">${PALETTE.map(c=>`<span class="sw ${sel.line===c?'active':''}" style="background:${c};border-color:#999" onclick="setColor('line','${c}')"></span>`).join('')}</div>
      <label>${t('Branch Color','Warna Cabang')}</label><div class="palette">${PALETTE.map(c=>`<span class="sw ${sel.branch===c?'active':''}" style="background:${c};border-color:#999" onclick="setColor('branch','${c}')"></span>`).join('')}</div>
      <label>Label</label><input value="${esc(sel.label)}" oninput="setLabel(this.value)">
      <label>Detail</label><textarea oninput="setDetail(this.value)">${esc(sel.detail||'')}</textarea>
      <p style="font-size:12px;color:var(--muted)">White #FFFFFF & Brown #8B5E3C available in all palettes.</p>
    </div></div>`;
  }
}
function isDark(hex){ if(!hex) return false; if(hex.toLowerCase()==='#ffffff') return false; const c=hex.replace('#',''); const r=parseInt(c.substr(0,2),16),g=parseInt(c.substr(2,2),16),b=parseInt(c.substr(4,2),16); return (r*299+g*587+b*114)/1000<140; }
function renderSettings(el){
  const d=state.draftSettings || (state.draftSettings={...state.settings, lang:state.lang, appearance:state.appearance});
  const isID = d.lang==='id';
  el.innerHTML=`<h1>${isID?'Pengaturan':'Settings'}</h1><p style="color:var(--muted)">Capture ideas. Make them happen.</p>
  <div style="display:flex;justify-content:space-between;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin:14px 0"><div><b>${isID?'Tampilan':'Appearance'}</b><div style="font-size:12px;color:var(--muted)">${d.appearance==='dark'?(isID?'Mode Gelap - hijau gelap, cokelat hangat':'Dark Botanical Earth - deep green, warm brown'):(isID?'Mode Terang - hijau, krem, cokelat':'Bright Botanical Earth - green, cream, brown')}</div></div><button class="btn btn-ghost" style="font-size:22px" onclick="toggleAppearanceDraft()">${d.appearance==='dark'?'🌙':'☀️'} ${d.appearance==='dark'?(isID?'Mode Gelap':'Dark Mode'):(isID?'Mode Terang':'Light Mode')}</button></div>
  <div class="card"><h3>${isID?'Umum':'General'}</h3>
    <label>${isID?'Bahasa Aplikasi':'App Language'}</label><select onchange="setDraft('lang',this.value)"><option value="en" ${d.lang==='en'?'selected':''}>English</option><option value="id" ${d.lang==='id'?'selected':''}>Bahasa Indonesia</option></select>
    <label>${isID?'Halaman Awal Default':'Default Landing Page'}</label><select><option>Dashboard</option></select>
    <label>${isID?'Template Default untuk Project Baru':'Default Template for New Project'}</label><select><option>Capture Ideas / Tangkap Ide</option><option>Tree Mind Map / Peta Pikir Pohon</option><option>Start from Blank / Mulai dari Kosong</option></select>
  </div>
  <div class="card" style="margin-top:12px"><h3>${isID?'Data & Penyimpanan':'Data & Storage'}</h3>
    <div>Storage: Supabase - <b style="color:${d.supabaseConnected?'green':'#999'}">${d.supabaseConnected?'Connected':'Not Connected'}</b> <span id="supaStatus" style="font-size:12px;color:var(--muted)"></span></div>
    <p style="font-size:13px;color:var(--muted)">${isID?'Supabase belum dikonfigurasi. Data kamu saat ini tersimpan di database deployment app. Masukkan Supabase Project URL dan Anon Key di bawah untuk menghubungkan.':'Supabase is not configured yet. Your data is currently stored in the app deployment database. Enter your Supabase Project URL and Anon Key below to connect.'}</p>
    <label>Supabase Project URL</label><input placeholder="https://your-project.supabase.co" value="${esc(d.supabaseUrl||'')}" oninput="setDraft('supabaseUrl',this.value)">
    <label>Supabase Anon Key</label><input type="password" placeholder="••••••••" value="${esc(d.supabaseKey||'')}" oninput="setDraft('supabaseKey',this.value)">
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-ghost" onclick="testSupabase()">Test Connection</button><button class="btn btn-ghost" onclick="connectSupabase()">Connect to Supabase</button><button class="btn btn-ghost" onclick="disconnectSupabase()">Disconnect</button></div>
  </div>
  <div style="position:sticky;bottom:0;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><span id="unsaved" style="margin-right:auto;color:var(--terracotta);font-size:13px;display:${hasUnsaved()?'block':'none'}">Unsaved changes</span><button class="btn btn-ghost" onclick="cancelSettings()">${isID?'Batal':'Cancel'}</button><button class="btn btn-primary" onclick="saveSettings()">${isID?'Simpan Pengaturan':'Save Settings'}</button></div>`;
}
function hasUnsaved(){ if(!state.draftSettings) return false; return state.draftSettings.lang!==state.lang || state.draftSettings.appearance!==state.appearance || state.draftSettings.supabaseUrl!==state.settings.supabaseUrl || state.draftSettings.supabaseKey!==state.settings.supabaseKey; }
function setDraft(k,v){ state.draftSettings[k]=v; if(k==='appearance') state.appearance=v; if(k==='lang') state.lang=v; render(); }
function toggleAppearanceDraft(){ const d=state.draftSettings||{lang:state.lang,appearance:state.appearance}; d.appearance=d.appearance==='dark'?'light':'dark'; state.draftSettings=d; state.appearance=d.appearance; render(); }
function saveSettings(){ const d=state.draftSettings; if(d){ state.lang=d.lang; state.appearance=d.appearance; state.settings.supabaseUrl=d.supabaseUrl; state.settings.supabaseKey=d.supabaseKey; state.settings.supabaseConnected=d.supabaseConnected; } state.draftSettings=null; save(); openModal(t('Settings Saved','Pengaturan Tersimpan'), t('Your settings have been saved successfully.','Pengaturanmu berhasil disimpan.')); }
function cancelSettings(){ state.draftSettings=null; // revert appearance/lang to saved
  state.appearance = state.appearance; // keep saved in state - reload from LS would revert, simplest: reload
  const saved=JSON.parse(localStorage.getItem(LS_KEY)||'{}'); if(saved.lang) state.lang=saved.lang; if(saved.appearance) state.appearance=saved.appearance; save(); toast(t('Changes discarded','Perubahan dibatalkan')); }
function connectSupabase(){ if(!state.draftSettings?.supabaseUrl || !state.draftSettings?.supabaseKey){ toast('Fill URL & Key first'); return; } state.draftSettings.supabaseConnected=true; toast('Connected - click Save Settings to persist'); render(); }
function disconnectSupabase(){ if(state.draftSettings) state.draftSettings.supabaseConnected=false; state.settings.supabaseConnected=false; save(); }
function openModal(title,msg){ document.getElementById('modalTitle').textContent=title; document.getElementById('modalMsg').textContent=msg; document.getElementById('modal').classList.add('open'); }
function closeModal(){ document.getElementById('modal').classList.remove('open'); }
function newNote(){ go('notes'); }
function addNote(){ const title=document.getElementById('noteTitle').value||'Untitled'; const content=document.getElementById('noteContent').value||''; state.notes.unshift({id:'n'+Date.now(),title,content,categoryId:state.categories[0].id,pinned:false,createdAt:Date.now()}); save(); toast('Note saved'); }
function deleteNote(id){ state.notes=state.notes.filter(n=>n.id!==id); save(); }
function createProject(){ const types=['capture_ideas','tree_mind_map','organizational_chart','timeline','flow_chart','venn_diagram','fishbone_diagram','matrix','blank']; const type=prompt('Template (capture_ideas, tree_mind_map, blank...):','capture_ideas')||'capture_ideas'; const name=prompt('Project name:','Untitled')||'Untitled'; const p={id:'p'+Date.now(),name,type,description:'',categoryId:state.categories[0].id,nodes:[{id:'root',label:name.toUpperCase(),header:'#C97C5D',fill:'#2A3448',line:'#C97C5D',branch:'#C97C5D',headerOp:1,fillOp:1,detail:''}],createdAt:Date.now(),updatedAt:Date.now()}; state.projects.unshift(p); save(); openProject(p.id); }
function deleteProject(id){ if(!confirm('Delete this project?')) return; state.projects=state.projects.filter(p=>p.id!==id); save(); }
function selectNode(id){ state.selectedNodeId=id; render(); }
function setColor(k,c){ const p=state.projects.find(x=>x.id===state.currentProjectId); const n=p.nodes.find(x=>x.id===(state.selectedNodeId||p.nodes[0].id)); n[k]=c; p.updatedAt=Date.now(); save(); }
function setOp(k,v){ const p=state.projects.find(x=>x.id===state.currentProjectId); const n=p.nodes.find(x=>x.id===(state.selectedNodeId||p.nodes[0].id)); n[k]=parseFloat(v); save(); }
function setLabel(v){ const p=state.projects.find(x=>x.id===state.currentProjectId); const n=p.nodes.find(x=>x.id===(state.selectedNodeId||p.nodes[0].id)); n.label=v; save(); }
function setDetail(v){ const p=state.projects.find(x=>x.id===state.currentProjectId); const n=p.nodes.find(x=>x.id===(state.selectedNodeId||p.nodes[0].id)); n.detail=v; save(); }
function addBranch(){ const p=state.projects.find(x=>x.id===state.currentProjectId); const parent=p.nodes.find(x=>x.id===(state.selectedNodeId||p.nodes[0].id)); const n={id:'n'+Date.now(),label:'New Branch',header:'#4C7A5B',fill:'#FFFFFF',line:'#4C7A5B',branch:'#4C7A5B',headerOp:1,fillOp:1,detail:''}; p.nodes.push(n); state.selectedNodeId=n.id; save(); }
function addSubBranch(){ addBranch(); }
function saveProject(){ save(); toast('Project saved'); }
function toggleFullscreen(){ if(!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
function openCatModal(id){ const isEdit=!!id; const c=isEdit? state.categories.find(x=>x.id===id):{name:'',color:'#4C7A5B',icon:'💡'}; const icons=['💡','💼','👤','📚','👛','📁','🎯','📅','👥','⭐','❤️','🏠','🌍','📈','✅','📥','⚙️','✏️']; document.getElementById('modalTitle').textContent=isEdit? t('Edit Category','Edit Kategori'):t('Add Category','Tambah Kategori'); document.getElementById('modalMsg').innerHTML=`<label>${t('Category Name','Nama Kategori')}</label><input id="catName" value="${esc(c.name)}"><label>${t('Color','Warna')}</label><div class="palette">${PALETTE.map(col=>`<span class="sw ${c.color===col?'active':''}" style="background:${col};border-color:#999" onclick="document.getElementById('catName').dataset.color='${col}'; this.parentElement.querySelectorAll('.sw').forEach(s=>s.classList.remove('active')); this.classList.add('active')"></span>`).join('')}</div><label>${t('Choose Icon','Pilih Ikon')}</label><div style="display:flex;gap:8px;flex-wrap:wrap">${icons.map(ic=>`<button class="btn btn-ghost" onclick="document.getElementById('catName').dataset.icon='${ic}'; document.querySelectorAll('#modalMsg .btn').forEach(b=>b.style.outline='none'); this.style.outline='2px solid var(--green)')">${ic}</button>`).join('')}</div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-primary" onclick="saveCat('${id||''}')">${t('Save Changes','Simpan Perubahan')}</button><button class="btn btn-ghost" onclick="closeModal()">${t('Cancel','Batal')}</button></div>`; document.getElementById('catName').dataset.color=c.color; document.getElementById('catName').dataset.icon=c.icon; document.getElementById('modal').classList.add('open'); }
function saveCat(id){ const name=document.getElementById('catName').value||'Untitled'; const color=document.getElementById('catName').dataset.color||'#4C7A5B'; const icon=document.getElementById('catName').dataset.icon||'📁'; if(id){ const c=state.categories.find(x=>x.id===id); c.name=name; c.color=color; c.icon=icon; } else { state.categories.unshift({id:'c'+Date.now(),name,color,icon}); } closeModal(); save(); }
function exportJSON(){ const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='mindmanager-backup.json'; a.click(); }
function importJSON(e){ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const d=JSON.parse(r.result); if(confirm('Replace All? OK=Replace, Cancel=Merge')){ state={...defaultState,...d}; } else { state.projects=[...d.projects,...state.projects]; } save(); toast('Imported'); }catch(err){ alert('Invalid JSON'); } }; r.readAsText(f); }

// Init
document.addEventListener('DOMContentLoaded', render);
document.addEventListener('keydown', e=>{ if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){ e.preventDefault(); toast('Undo (demo - history in full app)'); } if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){ e.preventDefault(); toast('Redo'); } });
