<script>
  import { onMount } from 'svelte'

  let books = []
  let page = 1
  let lastPage = 1
  let search = ''
  let loading = false

  let form = {
    title: '',
    author: '',
    price: '',
    stock: '',
  }

  let isEdit = false
  let editId = null

  const API_URL = 'http://127.0.0.1:8000/api/books'

  const fetchBooks = async () => {
    loading = true

    const res = await fetch(
      `${API_URL}?page=${page}&search=${search}`
    )
    const json = await res.json()

    books = json.data
    lastPage = json.pagination.last_page

    loading = false
  }

  onMount(fetchBooks)

  const submitForm = async () => {
    if (isEdit) {
      await fetch(`${API_URL}/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    } else {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    }

    resetForm()
    fetchBooks()
  }

  const editBook = book => {
    isEdit = true
    editId = book.id
    form = { ...book }
  }

  const deleteBook = async id => {
    if (!confirm('Xoá sách này?')) return

    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    })

    fetchBooks()
  }

  const resetForm = () => {
    isEdit = false
    editId = null
    form = {
      title: '',
      author: '',
      price: '',
      stock: '',
    }
  }
</script>

<h1>📚 Quản lý sách</h1>

<!-- 🔍 Search -->
<input
  placeholder="🔍 Tìm theo tiêu đề..."
  bind:value={search}
  on:input={() => {
    page = 1
    fetchBooks()
  }}
/>

<!-- ⏳ Loading -->
{#if loading}
  <p>⏳ Đang tải...</p>
{/if}

<!-- ❌ Không tìm thấy -->
{#if !loading && books.length === 0}
  <p>❌ Không tìm thấy sách</p>
{/if}

<!-- ➕✏️ Form -->
<h2>{isEdit ? '✏️ Sửa sách' : '➕ Thêm sách'}</h2>

<form on:submit|preventDefault={submitForm}>
  <input bind:value={form.title} placeholder="Tiêu đề" required />
  <input bind:value={form.author} placeholder="Tác giả" required />
  <input type="number" bind:value={form.price} placeholder="Giá" required />
  <input type="number" bind:value={form.stock} placeholder="Tồn kho" required />

  <button type="submit">
    {isEdit ? 'Cập nhật' : 'Thêm'}
  </button>

  {#if isEdit}
    <button type="button" on:click={resetForm}>Huỷ</button>
  {/if}
</form>

<!-- 📋 Table -->
{#if books.length > 0}
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Tiêu đề</th>
        <th>Tác giả</th>
        <th>Giá</th>
        <th>Tồn kho</th>
        <th>Hành động</th>
      </tr>
    </thead>
    <tbody>
      {#each books as book}
        <tr>
          <td>{book.id}</td>
          <td>{book.title}</td>
          <td>{book.author}</td>
          <td>{book.price.toLocaleString('vi-VN')} đ</td>
          <td>{book.stock}</td>
          <td>
            <button on:click={() => editBook(book)}>✏️</button>
            <button on:click={() => deleteBook(book.id)}>🗑</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}

<!-- Pagination -->
<div>
  <button disabled={page === 1} on:click={() => (page--, fetchBooks())}>
    ◀ Prev
  </button>

  <span>Page {page} / {lastPage}</span>

  <button
    disabled={page === lastPage}
    on:click={() => (page++, fetchBooks())}
  >
    Next ▶
  </button>
</div>
