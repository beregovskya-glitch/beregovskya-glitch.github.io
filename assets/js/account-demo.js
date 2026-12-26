(() => {
 const K={fav:'eclips.account.favorites.v1',chat:'eclips.account.chat.v1',reviews:'eclips.reviews.v1',session:'eclips.session.v1'};
 const read=(k,fallback=[])=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const services=[...document.querySelectorAll('.price-row')];
 services.forEach((row,i)=>{
  const name=row.querySelector('.price-row__name')?.childNodes[0]?.textContent.trim(); if(!name)return;
  const b=document.createElement('button'); b.type='button'; b.className='favorite-toggle'; b.textContent='♡ В избранное';
  b.style.cssText='margin:10px 0 0;background:transparent;color:#c9a96e;border:1px solid #8a7047;padding:6px 10px;cursor:pointer';
  b.setAttribute('aria-label',`Добавить ${name} в избранное`);
  if(read(K.fav).some(x=>x.name===name))b.textContent='♥ В избранном';
  row.appendChild(b);
  b.addEventListener('click',()=>{let fav=read(K.fav); const exists=fav.some(x=>x.name===name); fav=exists?fav.filter(x=>x.name!==name):[...fav,{name,price:row.querySelector('.price-row__price')?.textContent.trim()||''}];write(K.fav,fav);b.textContent=exists?'♡ В избранное':'♥ В избранном';});
 });
 const favNode=document.querySelector('#favorites'); if(favNode){const fav=read(K.fav);favNode.innerHTML='';if(!fav.length)favNode.innerHTML='<li class="account-muted">Пока нет избранных услуг. Добавьте их в прайсе.</li>';fav.forEach((x,i)=>{const li=document.createElement('li');li.className='service-fav';li.textContent=`${x.name} — ${x.price}`;const b=document.createElement('button');b.type='button';b.textContent='Убрать';b.onclick=()=>{const v=read(K.fav);v.splice(i,1);write(K.fav,v);location.reload()};li.appendChild(b);favNode.appendChild(li)});}
 const session=read(K.session,null);const welcome=document.querySelector('#welcome');if(welcome&&session?.name)welcome.textContent=`Здравствуйте, ${session.name}. Демонстрационный профиль клиента.`;
 const coupon=document.querySelector('#couponForm');coupon?.addEventListener('submit',e=>{e.preventDefault();const code=new FormData(coupon).get('code').trim().toUpperCase();document.querySelector('#couponResult').textContent=code==='WELCOME10'?'Купон активен: скидка 10% на первое посещение. Условия проверяются на сервере в реальной системе.':'Купон не найден или срок его действия истёк.';});
 const reviewNode=document.querySelector('#myReviews');if(reviewNode){const reviews=read(K.reviews).filter(x=>!session?.login||x.user===session.login);if(!reviews.length)reviewNode.innerHTML='<li class="account-muted">Ваших отзывов пока нет. После завершённой услуги их можно оставить в разделе отзывов.</li>';else reviews.forEach(r=>{const li=document.createElement('li');li.textContent=`${r.service} · ${'★'.repeat(Number(r.rating))} · ${r.text}`;reviewNode.appendChild(li)});}
 const chatNode=document.querySelector('#chat');const chatForm=document.querySelector('#chatForm');const renderChat=()=>{if(!chatNode)return;const messages=read(K.chat);chatNode.innerHTML='';if(!messages.length)messages.push({sender:'salon',text:'Здравствуйте! Напишите, чем мы можем помочь.'});messages.forEach(m=>{const p=document.createElement('p');p.className='chat-message'+(m.sender==='salon'?' admin':'');p.textContent=(m.sender==='salon'?'Салон: ':'Вы: ')+m.text;chatNode.appendChild(p)});chatNode.scrollTop=chatNode.scrollHeight};renderChat();chatForm?.addEventListener('submit',e=>{e.preventDefault();const input=chatForm.elements.message;const messages=read(K.chat);const text=input.value.trim();if(!text)return;messages.push({sender:'client',text});write(K.chat,messages);input.value='';renderChat();});
})();
