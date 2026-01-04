import { useEffect, useState } from 'react'
import axios from 'axios'

function App() {  
  const fetchBooks = async () => {
    setLoading(true)

    const res = await axios.get(
      'http://127.0.0.1:8000/api/books',
      {
        params: {
          page,
          search,
        },
      }
    )

    setBooks(res.data.data)
    setLastPage(res.data.pagination.last_page)

    setLoading(false)
  }
  const [books, setBooks] = useState([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    title: '',
    author: '',
    price: '',
    stock: '',
  })

  const [isEdit, setIsEdit] = useState(false)
  const [editId, setEditId] = useState(null)
  const editBook = book => {
    setIsEdit(true)
    setEditId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      price: book.price,
      stock: book.stock,
    })
  }

  const deleteBook = async id => {
    if (!confirm('Xoá sách này?')) return

    await axios.delete(
      `http://127.0.0.1:8000/api/books/${id}`
    )

    fetchBooks()
  }

  const resetForm = () => {
    setIsEdit(false)
    setEditId(null)
    setForm({
      title: '',
      author: '',
      price: '',
      stock: '',
    })
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      fetchBooks()
    }, 500)

    return () => clearTimeout(timer)
  }, [search])



  return (
    <div className="container">
      <h1>📚 Danh sách sách</h1>
    <input
      type="text"
      placeholder="🔍 Tìm theo tiêu đề sách..."
      value={search}
      onChange={e => setSearch(e.target.value)}
    />
    {/* ⏳ Loading */}
    {loading && <p>⏳ Đang tải...</p>}

    {/* ❌ Không tìm thấy */}
    {!loading && books.length === 0 && (
      <p>❌ Không tìm thấy sách</p>
    )}
    <h2>{isEdit ? '✏️ Sửa sách' : '➕ Thêm sách'}</h2>

  <form
    onSubmit={async e => {
      e.preventDefault()

      if (isEdit) {
        await axios.put(
          `http://127.0.0.1:8000/api/books/${editId}`,
          form
        )
      } else {
        await axios.post(
          'http://127.0.0.1:8000/api/books',
          form
        )
      }

      resetForm()
      fetchBooks()
    }}
  >
    <input
      placeholder="Tiêu đề"
      value={form.title}
      onChange={e => setForm({ ...form, title: e.target.value })}
      required
    />

    <input
      placeholder="Tác giả"
      value={form.author}
      onChange={e => setForm({ ...form, author: e.target.value })}
      required
    />

    <input
      type="number"
      placeholder="Giá"
      value={form.price}
      onChange={e => setForm({ ...form, price: e.target.value })}
      required
    />

    <input
      type="number"
      placeholder="Tồn kho"
      value={form.stock}
      onChange={e => setForm({ ...form, stock: e.target.value })}
      required
    />

    <button type="submit">
      {isEdit ? 'Cập nhật' : 'Thêm'}
    </button>

    {isEdit && (
      <button type="button" onClick={resetForm}>
        Huỷ
      </button>
    )}
  </form>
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
          {books.map(book => (
            <tr key={book.id}>
              <td>{book.id}</td>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{Number(book.price).toLocaleString('vi-VN')} đ</td>
              <td>{book.stock}</td>
              <td>
                <button onClick={() => editBook(book)}>✏️</button>
                <button onClick={() => deleteBook(book.id)}>🗑</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          ◀ Prev
        </button>

        <span>
          Page {page} / {lastPage}
        </span>

        <button
          disabled={page === lastPage}
          onClick={() => setPage(page + 1)}
        >
          Next ▶
        </button>
      </div>
    </div>
  )
}

export default App
