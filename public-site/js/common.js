const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const money=p=>p.purpose==='rent'?`${inr(p.price)} <small>/ month</small>`:inr(p.price);
function card(p){
  const bg=p.images&&p.images[0]?` style="background-image:url('${esc(p.images[0].url)}')"`:'';
  return `<a class="card" href="/property.html?id=${esc(p._id)}"><div class="img"${bg}><span class="badge">${p.purpose==='rent'?'For rent':'For sale'}</span></div><h3>${esc(p.title)}</h3><div class="meta"><span>${esc(p.location)}</span><span>${esc(p.propertyType)}</span><span>${p.bedrooms} bed</span><span>${p.bathrooms} bath</span><span>${p.area} sq ft</span></div><div class="price">${money(p)}</div></a>`;
}
function chrome(){
  const n=$('#nav');
  if(n)n.innerHTML=`<a class="logo" href="/">Living Space</a><div><a href="/listings.html?purpose=sale">Buy</a><a href="/listings.html?purpose=rent">Rent</a><a href="/sell.html">Sell</a><a href="/#contact">Contact</a><a class="cta" href="/sell.html">List your property</a></div>`;
  const f=$('#foot');
  if(f)f.innerHTML=`<div class="fcols"><div><h3>Living Space</h3><p>Architect-designed homes to buy and rent, with honest descriptions and real details.</p></div><div><h3>Explore</h3><a href="/listings.html?purpose=sale">Buy a home</a><a href="/listings.html?purpose=rent">Rent a home</a><a href="/sell.html">Sell or rent out</a></div><div><h3>Company</h3><a href="/#contact">Contact us</a><a href="/admin">Admin login</a></div></div><div class="copy">&copy; ${new Date().getFullYear()} Living Space. All rights reserved.</div>`;
}
chrome();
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