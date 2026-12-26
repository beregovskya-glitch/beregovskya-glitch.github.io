const message = document.querySelector('#message');
async function request(path, method = 'GET', body) {
  const response = await fetch(path, {method, headers: {'Content-Type': 'application/json'}, body: body === undefined ? undefined : JSON.stringify(body)});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
async function refresh() {
  try {
    const data = await request('/api/bookings');
    const rows = document.querySelector('#rows');
    rows.replaceChildren();
    for (const item of data) {
      const tr = document.createElement('tr');
      for (const value of [item.id, item.name, item.phone, `${item.service} ${item.date}`]) {
        const td = document.createElement('td'); td.textContent = value; tr.append(td);
      }
      const cell = document.createElement('td');
      const select = document.createElement('select'); select.setAttribute('aria-label', `Статус заявки ${item.id}`);
      for (const [value, label] of [['new', 'Новая'], ['confirmed', 'Подтверждена'], ['cancelled', 'Отменена']]) {
        const option = document.createElement('option'); option.value = value; option.textContent = label; select.append(option);
      }
      select.value = item.status;
      select.onchange = async () => {try {await request(`/api/bookings/${item.id}`, 'PATCH', {status: select.value}); message.textContent = 'Статус сохранён.';} catch(error) {message.textContent = error.message; await refresh();}};
      cell.append(select); tr.append(cell);
      const actions = document.createElement('td'); const button = document.createElement('button'); button.textContent = 'Удалить';
      button.onclick = async () => {if (!confirm('Удалить заявку?')) return; try {await request(`/api/bookings/${item.id}`, 'DELETE'); await refresh();} catch(error) {message.textContent = error.message;}};
      actions.append(button); tr.append(actions); rows.append(tr);
    }
    message.textContent = `Заявок: ${data.length}`;
  } catch(error) {message.textContent = error.message;}
}
document.querySelector('#serverLogin').onsubmit = async event => {event.preventDefault(); try {await request('/api/login', 'POST', Object.fromEntries(new FormData(event.target))); await refresh();} catch(error) {message.textContent = error.message;}};
document.querySelector('#refresh').onclick = refresh;
document.querySelector('#exit').onclick = async () => {await request('/api/logout', 'POST', {}); document.querySelector('#rows').replaceChildren(); message.textContent = 'Вы вышли из журнала.';};
refresh();
