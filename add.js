import { data } from './store.js';

export function addBook() {
  return `<h1>Add book</h1>
    <form data-act="add" class="stack" novalidate>
      <label>Title <input name="title" autocomplete="off" required></label>
      <label>Total pages <input name="totalPages" inputmode="numeric" pattern="[0-9]*" autocomplete="off" required></label>
      <label><span>Current page <small>(optional, if already started)</small></span> <input name="startPage" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="0"></label>
      <p class="msg" role="alert"></p>
      <div class="row"><a class="btn quiet" href="#/">Cancel</a><button>Add</button></div>
    </form>`;
}
