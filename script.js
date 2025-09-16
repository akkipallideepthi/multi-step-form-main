// elements
const steps = [...document.querySelectorAll('.step-panel')];
const indicators = [...document.querySelectorAll('.desk-step')];
const back = document.getElementById('back');
const next = document.getElementById('next');
const confirm = document.getElementById('confirm');
const changeBtn = document.getElementById('change');
const bill = document.getElementById('bill');

let i = 0;           // current step index (0..4)
let yearly = false;

// helpers
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => `$${n}`;

// view control
function show(idx){
  steps.forEach((p,k)=>p.classList.toggle('active', k===idx));
  indicators.forEach((li,k)=>li.classList.toggle('active', k===Math.min(idx,3)));

  back.style.visibility = idx===0 ? 'hidden' : 'visible';
  next.style.display    = idx===steps.length-2 ? 'none'  : (idx===steps.length-1 ? 'none':'inline-flex');
  confirm.style.display = idx===steps.length-2 ? 'inline-flex' : 'none';

  // ADDED: keep container height equalized after each change
  if (window.equalizeStepHeights) window.equalizeStepHeights();
}
show(i);

// step 1 validation (inline error at label-right)
function validateStep1(){
  const defs = [
    {el: $('#name'),  test:v=>v.trim().length>0,                      msg:'This field is required'},
    {el: $('#email'), test:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),    msg:'Enter a valid email'},
    {el: $('#phone'), test:v=>v.trim().length>=7,                      msg:'This field is required'},
  ];
  let ok = true;
  defs.forEach(({el,test,msg})=>{
    const err = el.previousElementSibling.querySelector('.err');
    const pass = test(el.value);
    if(!pass){ ok=false; el.classList.add('invalid'); err.textContent = msg; }
    else{ el.classList.remove('invalid'); err.textContent=''; }
  });
  return ok;
}

// plan/addons/state
function selectedPlan(){
  const r = document.querySelector('input[name="plan"]:checked');
  if(!r) return null;
  const price = yearly ? +r.dataset.year : +r.dataset.month;
  return { name:r.value, price };
}
function selectedAdds(){
  return $$('.addon input:checked').map(c => ({
    key: c.dataset.key,
    price: yearly ? +c.dataset.year : +c.dataset.month
  }));
}

// UI updates
function updatePrices(){
  $$('.plan').forEach(l=>{
    const r = l.querySelector('input');
    const price = yearly ? +r.dataset.year : +r.dataset.month;
    l.querySelector('.price').textContent = `${money(price)}/${yearly?'yr':'mo'}`;
    const promo = l.querySelector('.promo');
    if(promo) promo.style.display = yearly ? 'block' : 'none';
  });
  $$('.addon').forEach(l=>{
    const c = l.querySelector('input');
    const cost = yearly ? +c.dataset.year : +c.dataset.month;
    l.querySelector('.cost').textContent = `+${money(cost)}/${yearly?'yr':'mo'}`;
  });
}
function renderSummary(){
  const p = selectedPlan(); if(!p) return;
  $('#sum-plan').textContent = `${p.name} (${yearly?'Yearly':'Monthly'})`;
  $('#sum-plan-price').textContent = `${money(p.price)}/${yearly?'yr':'mo'}`;

  const adds = selectedAdds();
  const wrap = $('#sum-adds'); wrap.innerHTML='';
  adds.forEach(a=>{
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span>${a.key}</span><strong>+${money(a.price)}/${yearly?'yr':'mo'}</strong>`;
    wrap.appendChild(row);
  });

  const total = p.price + adds.reduce((s,a)=>s+a.price,0);
  $('#sum-period').textContent = yearly ? 'year' : 'month';
 //removed+before total
  $('#sum-total').textContent = `${money(total)}/${yearly?'yr':'mo'}`;
}

// listeners
bill.addEventListener('change', ()=>{ yearly = bill.checked; updatePrices(); renderSummary(); });

next.addEventListener('click', ()=>{
  if(i===0 && !validateStep1()) return;
  if(i===1 && !selectedPlan()){ alert('Please select a plan.'); return; }
  i = Math.min(i+1, steps.length-1);
  show(i); renderSummary();
});
back.addEventListener('click', ()=>{ i = Math.max(i-1,0); show(i); renderSummary(); });
changeBtn.addEventListener('click', ()=>{ i = 1; show(i); });

$$('input[name="plan"]').forEach(r=>r.addEventListener('change', renderSummary));
$$('.addon input').forEach(c=>c.addEventListener('change', renderSummary));

document.getElementById('form').addEventListener('submit', e=>{
  e.preventDefault();
  renderSummary();
  i = 4; // thank you
  show(i);
});

// ------- Equal height for multi-step form (ADDED) -------
(function () {
  const shell = document.querySelector('[data-form-shell]');
  if (!shell) return;

  const stepsEls = Array.from(document.querySelectorAll('.step-panel'));
  if (!stepsEls.length) return;

  function measureTallest() {
    let max = 0;

    // Save inline styles to restore later
    const saved = stepsEls.map(s => ({
      display: s.style.display,
      visibility: s.style.visibility,
      position: s.style.position
    }));

    // Temporarily reveal hidden steps to measure natural height
    stepsEls.forEach(s => {
      s.style.visibility = 'hidden';
      s.style.display = 'block';
      s.style.position = 'static';
      const h = s.offsetHeight;
      if (h > max) max = h;
    });

    // Restore original inline styles
    stepsEls.forEach((s, i) => {
      s.style.display = saved[i].display;
      s.style.visibility = saved[i].visibility;
      s.style.position = saved[i].position;
    });

    shell.style.setProperty('--step-h', max + 'px');
  }

  // Expose so show() can call it after each step change
  window.equalizeStepHeights = measureTallest;

  // Recompute on resize (debounced)
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(measureTallest, 150);
  });

  // First run
  measureTallest();
})();

// init
updatePrices();
renderSummary();






 