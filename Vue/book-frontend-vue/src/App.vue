<template>
 
  <div class="container">
    <h1>📚 Danh sách sách</h1>
    <input
        v-model="search"
        @keyup.enter="fetchBooks"
        placeholder="🔍 Tìm theo tiêu đề sách..."
        class="search"
      />

    <button @click="fetchBooks">Search</button>

  <h2>{{ isEdit ? '✏️ Sửa sách' : '➕ Thêm sách' }}</h2>

  <form @submit.prevent="submitForm" class="form">
    <input v-model="form.title" placeholder="Tiêu đề" required />
    <input v-model="form.author" placeholder="Tác giả" required />
    <input v-model.number="form.price" placeholder="Giá" required />
    <input v-model.number="form.stock" placeholder="Tồn kho" required />

    <button type="submit">
      {{ isEdit ? 'Cập nhật' : 'Thêm' }}
    </button>

    <button v-if="isEdit" type="button" @click="resetForm">
      Huỷ
    </button>
  </form>
    
  <table v-if="books.length > 0">
    <thead>
      <tr>
        <th>ID</th>
        <th>Tiêu đề</th>
        <th>Tác giả</th>
        <th>Giá</th>
        <th>Tồn kho</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="book in books" :key="book.id">
        <td>{{ book.id }}</td>
        <td>{{ book.title }}</td>
        <td>{{ book.author }}</td>
        <td>{{ formatPrice(book.price) }}</td>
        <td>{{ book.stock }}</td>
        <td>
          <button @click="editBook(book)">✏️</button>
          <button @click="deleteBook(book.id)">🗑</button>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- ❌ Không tìm thấy -->
  <p v-else class="empty">
    ❌ Không tìm thấy sách
  </p>

    <!-- Pagination -->
    <div
      v-if="books.length > 0"
      class="pagination"
    >
      <button :disabled="page === 1" @click="changePage(page - 1)">
        ◀ Prev
      </button>

      <span>Page {{ page }} / {{ lastPage }}</span>

      <button :disabled="page === lastPage" @click="changePage(page + 1)">
        Next ▶
      </button>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      books: [],
      page: 1,
      lastPage: 1,
      search: '',

      isEdit: false,
      editId: null,

      form: {
        title: '',
        author: '',
        price: '',
        stock: '',
      },
    }
  },
  mounted() {
    this.fetchBooks()
  },
  methods: {
    async fetchBooks() {
      const res = await axios.get(
        'http://127.0.0.1:8000/api/books',
        {
          params: {
            page: this.page,
            search: this.search,
          },
        }
      )

      this.books = res.data.data
      this.lastPage = res.data.pagination.last_page
    },

    async submitForm() {
      if (this.isEdit) {
        // ✏️ Update
        await axios.put(
          `http://127.0.0.1:8000/api/books/${this.editId}`,
          this.form
        )
      } else {
        // ➕ Create
        await axios.post(
          'http://127.0.0.1:8000/api/books',
          this.form
        )
      }

      this.resetForm()
      this.fetchBooks()
    },

    editBook(book) {
      this.isEdit = true
      this.editId = book.id
      this.form = { ...book }
    },

    async deleteBook(id) {
      if (!confirm('Bạn chắc chắn muốn xoá?')) return

      await axios.delete(
        `http://127.0.0.1:8000/api/books/${id}`
      )

      this.fetchBooks()
    },

    resetForm() {
      this.isEdit = false
      this.editId = null
      this.form = {
        title: '',
        author: '',
        price: '',
        stock: '',
      }
    },

    changePage(newPage) {
      this.page = newPage
      this.fetchBooks()
    },

    formatPrice(price) {
      return Number(price).toLocaleString('vi-VN') + ' đ'
    },
  },
}
</script>

<style>
.container {
  max-width: 900px;
  margin: 40px auto;
  font-family: Arial, sans-serif;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #ddd;
  padding: 8px;
}

th {
  background: #f4f4f4;
}

.pagination {
  margin-top: 20px;
  display: flex;
  gap: 20px;
  justify-content: center;
}
.empty {
  margin-top: 20px;
  text-align: center;
  color: #888;
  font-style: italic;
}
.form {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.form input {
  padding: 6px;
}

.form button {
  padding: 6px 10px;
}
</style>
