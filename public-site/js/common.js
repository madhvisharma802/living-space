const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
function card(p){
  const bg=p.images&&p.images[0]?` style="background-image:url('${esc(p.images[0].url)}')"`:'';
  return `<a class="card" href="/property.html?id=${esc(p._id)}"><div class="img"${bg}></div><h3>${esc(p.title)}</h3><div class="meta"><span>${esc(p.location)}</span><span>${esc(p.propertyType)}</span><span>${p.bedrooms} bed</span><span>${p.bathrooms} bath</span></div><div class="price">${inr(p.price)}</div></a>`;
}
function bindEnquiry(form,getProp){
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const m=form.querySelector('.msg'),b=form.querySelector('button');
    b.disabled=true;m.textContent='Sending your enquiry...';
    const f=Object.fromEntries(new FormData(form));
    const prop=getProp?getProp():f.property;
    try{
      const r=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name,email:f.email,phone:f.phone,message:f.message,property:prop||undefined})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error);
      m.textContent='Thank you. We will be in touch shortly.';form.reset();
    }catch(err){m.textContent=err.message||'Could not send your enquiry. Please try again.'}
    b.disabled=false;
  });
}