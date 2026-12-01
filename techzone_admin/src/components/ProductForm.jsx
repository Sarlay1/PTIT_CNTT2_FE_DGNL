import { useEffect, useState } from "react";

const emptyForm = {
  name: "",
  sku: "",
  category: "phone",
  price: "",
  stock: "0",
  status: "active",
};

export default function ProductForm({ product, categories, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || "",
        sku: product.sku || "",
        category: product.category || "phone",
        price: String(product.price ?? ""),
        stock: String(product.stock ?? 0),
        status: product.status || "active",
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [product]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: "", form: "" }));
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 3 || form.name.trim().length > 100) {
      next.name = "Tên sản phẩm từ 3 đến 100 ký tự";
    }
    if (!/^[A-Z]{4}-\d{3}$/.test(form.sku)) {
      next.sku = "SKU phải có dạng ABCD-123";
    }
    if (!form.category) next.category = "Vui lòng chọn danh mục";
    if (form.price === "" || Number(form.price) <= 0) next.price = "Giá phải lớn hơn 0";
    if (form.stock === "" || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      next.stock = "Tồn kho phải là số nguyên không âm";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    }, setErrors);
  }

  return (
    <div className="modal-backdrop">
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
        <h2 id="product-form-title">{product ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <label>Tên sản phẩm
            <input name="name" value={form.name} onChange={handleChange} />
            {errors.name && <small className="field-error">{errors.name}</small>}
          </label>
          <label>SKU
            <input name="sku" value={form.sku} onChange={handleChange} placeholder="VD: PHON-123" />
            {errors.sku && <small className="field-error">{errors.sku}</small>}
          </label>
          <label>Danh mục
            <select name="category" value={form.category} onChange={handleChange}>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {errors.category && <small className="field-error">{errors.category}</small>}
          </label>
          <label>Giá (VND)
            <input name="price" type="number" min="1" value={form.price} onChange={handleChange} />
            {errors.price && <small className="field-error">{errors.price}</small>}
          </label>
          <label>Tồn kho
            <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} />
            {errors.stock && <small className="field-error">{errors.stock}</small>}
          </label>
          <label>Trạng thái
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
          </label>
          {errors.form && <p className="field-error">{errors.form}</p>}
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onCancel} disabled={saving}>Huỷ</button>
            <button type="submit" className="add-button" disabled={saving}>{saving ? "Đang lưu..." : "Lưu"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
