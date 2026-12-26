(() => {
 const KEY='eclips.account.chat.v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
 const write=value=>localStorage.setItem(KEY,JSON.stringify(value));
 const list=document.querySelector('#adminChatMessages');const form=document.querySelector('#adminChatForm');if(!list||!form)return;
 const render=()=>{const rows=read();list.innerHTML='';if(!rows.length){list.textContent='Пока нет сообщений.';return}rows.forEach(item=>{const p=document.createElement('p');p.className='admin-note';p.textContent=(item.sender==='salon'?'Ответ салона: ':'Сообщение клиента: ')+item.text;list.appendChild(p)})};render();
 form.addEventListener('submit',event=>{event.preventDefault();const field=form.elements.message;const value=field.value.trim();if(!value)return;const rows=read();rows.push({sender:'salon',text:value,createdAt:new Date().toISOString()});write(rows);field.value='';document.querySelector('#adminChatStatus').textContent='Ответ сохранён в этом браузере.';render()});
})();
