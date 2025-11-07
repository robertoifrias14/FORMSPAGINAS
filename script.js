// Helpers
const qs = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));

// State
let state = {
  record: createEmptyRecord(),
  editingId: null
};

function createEmptyRecord(){
  return {
    id: null,
    personal: { nombre:'', documento:'', nacimiento:'', telefono:'' },
    familiares: [],
    condiciones: [],
    internamientos: [],
    createdAt: null
  }
}

// Navegación entre páginas
qsa('[data-to]').forEach(btn=>btn.addEventListener('click',e=>{
  const to = e.currentTarget.getAttribute('data-to'); showStep(Number(to));
}));

qsa('.step').forEach(s=>s.addEventListener('click',()=> showStep(Number(s.dataset.step))));

function showStep(n){
  qsa('.page').forEach(p=>p.classList.add('hidden'));
  const el = qs('#page'+n);
  if(el) el.classList.remove('hidden');
  qsa('.step').forEach(s=>s.classList.remove('active'));
  const active = qs('.step[data-step="'+n+'"]'); if(active) active.classList.add('active');
  if(n===5) renderPreview();
}

// Familiares
qs('#addFamilia').addEventListener('click',()=>{
  const n = qs('#fam_nombre').value.trim();
  const p = qs('#fam_parentesco').value.trim();
  const e = qs('#fam_edad').value.trim();
  if(!n) return alert('Ingrese el nombre del familiar');
  state.record.familiares.push({nombre:n,parentesco:p,edad:e});
  qs('#fam_nombre').value='';qs('#fam_parentesco').value='';qs('#fam_edad').value='';
  renderFamiliaList();
});

function renderFamiliaList(){
  const wrap = qs('#familiaList'); wrap.innerHTML='';
  state.record.familiares.forEach((f,idx)=>{
    const div = document.createElement('div'); div.className='list-item';
    div.innerHTML =
    `<div class=flex-between>
      <div><strong>${escapeHtml(f.nombre)}</strong>
      <div class=small>${escapeHtml(f.parentesco)} • ${escapeHtml(f.edad)}</div></div>
      <div class=controls>
          <button class=btn-ghost data-action="edit-fam" data-idx="${idx}">Editar</button>
          <button class=danger data-action="del-fam" data-idx="${idx}">Eliminar</button>
      </div>
    </div>`;
    wrap.appendChild(div);
  });
}

// Condiciones
qs('#addCond').addEventListener('click',()=>{
  const enf = qs('#cond_enfermedad').value.trim();
  const t = qs('#cond_tiempo').value.trim();
  const d = qs('#cond_detalle').value.trim();
  if(!enf) return alert('Ingrese la enfermedad');
  state.record.condiciones.push({enfermedad:enf,tiempo:t,detalle:d});
  qs('#cond_enfermedad').value='';qs('#cond_tiempo').value='';qs('#cond_detalle').value='';
  renderCondList();
});

function renderCondList(){
  const wrap = qs('#condList'); wrap.innerHTML='';
  state.record.condiciones.forEach((c,idx)=>{
    const div = document.createElement('div'); div.className='list-item';
    div.innerHTML =
    `<div class=flex-between>
      <div><strong>${escapeHtml(c.enfermedad)}</strong>
      <div class=small>${escapeHtml(c.tiempo)} • ${escapeHtml(c.detalle)}</div></div>
      <div class=controls>
        <button class=btn-ghost data-action="edit-cond" data-idx="${idx}">Editar</button>
        <button class=danger data-action="del-cond" data-idx="${idx}">Eliminar</button>
      </div>
    </div>`;
    wrap.appendChild(div);
  });
}

// Internamientos
qs('#addInt').addEventListener('click',()=>{
  const f = qs('#int_fecha').value;
  const c = qs('#int_centro').value.trim();
  const d = qs('#int_diag').value.trim();
  if(!f) return alert('Ingrese la fecha del internamiento');
  state.record.internamientos.push({fecha:f,centro:c,diagnostico:d});
  qs('#int_fecha').value='';qs('#int_centro').value='';qs('#int_diag').value='';
  renderIntList();
});

function renderIntList(){
  const wrap = qs('#intList'); wrap.innerHTML='';
  state.record.internamientos.forEach((i,idx)=>{
    const div = document.createElement('div'); div.className='list-item';
    div.innerHTML =
    `<div class=flex-between>
      <div><strong>${i.fecha}</strong>
      <div class=small>${escapeHtml(i.centro)} • ${escapeHtml(i.diagnostico)}</div></div>
      <div class=controls>
        <button class=btn-ghost data-action="edit-int" data-idx="${idx}">Editar</button>
        <button class=danger data-action="del-int" data-idx="${idx}">Eliminar</button>
      </div>
    </div>`;
    wrap.appendChild(div);
  });
}

// Preview
function renderPreview(){
  const personal = qs('#nombre').value.trim();
  state.record.personal.nombre = personal;
  state.record.personal.documento = qs('#documento').value.trim();
  state.record.personal.nacimiento = qs('#nacimiento').value;
  state.record.personal.telefono = qs('#telefono').value.trim();

  const p = state.record.personal;
  const wrap = qs('#preview'); wrap.innerHTML = '';

  wrap.innerHTML = `
    <h4>${escapeHtml(p.nombre || '(Sin nombre)')}</h4>
    <div class=small>Documento: ${escapeHtml(p.documento)} • Nac: ${escapeHtml(p.nacimiento)} • Tel: ${escapeHtml(p.telefono)}</div>
  `;

  renderSavedRecords();
}

// Guardar en localStorage
function getRecords(){
  try{ return JSON.parse(localStorage.getItem('db_records')||'[]') }catch(e){return []}
}
function saveRecords(arr){ localStorage.setItem('db_records',JSON.stringify(arr)); }

qs('#saveRecord').addEventListener('click',()=>{
  const personal = state.record.personal;
  if(!personal.nombre) return alert('Ingrese al menos el nombre en Datos Personales antes de grabar');
  const records = getRecords();
  if(state.editingId){
    const idx = records.findIndex(r=>r.id===state.editingId);
    if(idx>=0){ state.record.id = state.editingId; state.record.createdAt = records[idx].createdAt; records[idx] = {...state.record}; saveRecords(records); alert('Registro actualizado'); }
  } else {
    state.record.id = 'r_'+Date.now(); state.record.createdAt = new Date().toISOString(); records.push({...state.record}); saveRecords(records); alert('Registro guardado');
  }
  state.record = createEmptyRecord(); state.editingId = null; clearFormInputs(); renderSavedRecords(); showStep(5);
});

// Nuevo registro
qs('#newRecordBtn').addEventListener('click',()=>{
  state.record = createEmptyRecord(); state.editingId = null; clearFormInputs();
  renderFamiliaList(); renderCondList(); renderIntList(); renderPreview(); showStep(1);
});

function clearFormInputs(){
  ['#nombre','#documento','#nacimiento','#telefono','#fam_nombre','#fam_parentesco','#fam_edad','#cond_enfermedad','#cond_tiempo','#cond_detalle','#int_fecha','#int_centro','#int_diag'].forEach(s=>{const el=qs(s); if(el) el.value=''});
  qs('#familiaList').innerHTML=''; qs('#condList').innerHTML=''; qs('#intList').innerHTML=''; qs('#preview').innerHTML='';
}

function renderSavedRecords(){
  const wrap = qs('#recordsContainer'); const records = getRecords(); wrap.innerHTML='';
  if(records.length===0) { wrap.innerHTML='<div class=small>Sin registros guardados</div>'; return }
  records.slice().reverse().forEach(r=>{
    const d = document.createElement('div'); d.className='list-item';
    d.innerHTML = `<div class=flex-between><div><strong>${escapeHtml(r.personal.nombre)}</strong><div class=small>id: ${r.id} • creado: ${new Date(r.createdAt).toLocaleString()}</div></div>
                   <div class=controls>
                      <button class=btn-ghost data-action="view" data-id="${r.id}">Ver</button>
                      <button class=btn-primary data-action="edit" data-id="${r.id}">Editar</button>
                      <button class=danger data-action="del" data-id="${r.id}">Eliminar</button>
                   </div></div>`;
    wrap.appendChild(d);
  });

  qsa('#recordsContainer [data-action]').forEach(b=>b.addEventListener('click',e=>{
    const a = e.currentTarget.dataset.action; const id = e.currentTarget.dataset.id;
    if(a==='view') viewRecord(id);
    if(a==='edit') editRecord(id);
    if(a==='del') deleteRecord(id);
  }));
}

function viewRecord(id){
  const rec = getRecords().find(r=>r.id===id); if(!rec) return alert('Registro no encontrado');
  state.record = JSON.parse(JSON.stringify(rec)); state.editingId = null;
  populateFormFromState(); renderPreview(); showStep(5);
}

function editRecord(id){
  const rec = getRecords().find(r=>r.id===id); if(!rec) return alert('Registro no encontrado');
  state.record = JSON.parse(JSON.stringify(rec)); state.editingId = id; populateFormFromState(); renderFamiliaList(); renderCondList(); renderIntList(); showStep(1);
}

function deleteRecord(id){ if(!confirm('¿Eliminar registro?')) return; const arr = getRecords().filter(r=>r.id!==id); saveRecords(arr); renderSavedRecords(); }

function populateFormFromState(){
  const p = state.record.personal; qs('#nombre').value=p.nombre||''; qs('#documento').value=p.documento||''; qs('#nacimiento').value=p.nacimiento||''; qs('#telefono').value=p.telefono||'';
  renderFamiliaList(); renderCondList(); renderIntList(); renderPreview();
}

// Delegación de eventos listas
document.addEventListener('click',e=>{
  const a = e.target.closest('[data-action]'); if(!a) return;
  const action = a.dataset.action; const idx = a.dataset.idx;
  if(action==='del-fam'){ state.record.familiares.splice(idx,1); renderFamiliaList(); }
  if(action==='edit-fam'){ const f = state.record.familiares[idx]; qs('#fam_nombre').value=f.nombre; qs('#fam_parentesco').value=f.parentesco; qs('#fam_edad').value=f.edad; state.record.familiares.splice(idx,1); renderFamiliaList(); }
  if(action==='del-cond'){ state.record.condiciones.splice(idx,1); renderCondList(); }
  if(action==='edit-cond'){ const c = state.record.condiciones[idx]; qs('#cond_enfermedad').value=c.enfermedad; qs('#cond_tiempo').value=c.tiempo; qs('#cond_detalle').value=c.detalle; state.record.condiciones.splice(idx,1); renderCondList(); }
  if(action==='del-int'){ state.record.internamientos.splice(idx,1); renderIntList(); }
  if(action==='edit-int'){ const it = state.record.internamientos[idx]; qs('#int_fecha').value=it.fecha; qs('#int_centro').value=it.centro; qs('#int_diag').value=it.diagnostico; state.record.internamientos.splice(idx,1); renderIntList(); }
});

function escapeHtml(str){ if(!str && str!==0) return ''; return String(str).replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];}); }

// Inicializar
renderSavedRecords(); showStep(1);
