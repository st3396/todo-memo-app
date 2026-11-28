const form = document.getElementById('item-form');
const titleInput = document.getElementById('title-input');
const memoInput = document.getElementById('memo-input');
const listEl = document.getElementById('item-list');
const errorEl = document.getElementById('error-message');

function setError(message = '') {
  errorEl.textContent = message;
}

async function fetchItems() {
  setError();
  const res = await fetch('/api/items');
  if (!res.ok) {
    setError('一覧の読み込みに失敗しました');
    return;
  }
  const items = await res.json();
  renderItems(items);
}

function renderItems(items) {
  listEl.innerHTML = '';

  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = `item${item.completed ? ' completed' : ''}`;

    const mainDiv = document.createElement('div');
    mainDiv.className = 'item-main';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = item.completed;
    checkbox.addEventListener('change', async () => {
      const res = await fetch(`/api/items/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: checkbox.checked }),
      });
      if (res.ok) {
        fetchItems();
      } else {
        setError('更新に失敗しました');
      }
    });

    const textDiv = document.createElement('div');
    const titleP = document.createElement('p');
    titleP.className = 'item-title';
    titleP.textContent = item.title;
    textDiv.appendChild(titleP);

    if (item.memo) {
      const memoP = document.createElement('p');
      memoP.className = 'item-memo';
      memoP.textContent = item.memo;
      textDiv.appendChild(memoP);
    }

    mainDiv.appendChild(checkbox);
    mainDiv.appendChild(textDiv);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '削除';
    deleteBtn.addEventListener('click', async () => {
      const res = await fetch(`/api/items/${item.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchItems();
      } else {
        setError('削除に失敗しました');
      }
    });

    li.appendChild(mainDiv);
    li.appendChild(deleteBtn);
    listEl.appendChild(li);
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setError();

  const title = titleInput.value.trim();
  const memo = memoInput.value.trim();
  if (!title) {
    setError('タイトルを入力してください');
    return;
  }

  const res = await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, memo }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    setError(data.error || '追加に失敗しました');
    return;
  }

  titleInput.value = '';
  memoInput.value = '';
  fetchItems();
});

fetchItems();