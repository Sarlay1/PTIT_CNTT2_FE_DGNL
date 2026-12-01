import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axiosClient";
import ProductTable from "../components/ProductTable";
import ProductForm from "../components/ProductForm";
import ConfirmDialog from "../components/ConfirmDialog";
import useProductSearch from "../hooks/useProductSearch";

const LIMIT = 12;

export default function ProductPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const rawPage = Number(searchParams.get("page") || 1);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "";
    const status = searchParams.get("status") || "";
    const { data: products, total, loading, error, reload } = useProductSearch({
        q,
        category,
        status,
        page,
    });
    const [categories, setCategories] = useState([]);
    const [categoryError, setCategoryError] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingNow, setDeletingNow] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        api.get("/categories")
            .then((response) => setCategories(response.data))
            .catch((err) => setCategoryError(err.response?.data?.message || "Không thể tải danh mục sản phẩm"));
    }, []);

    function updateUrl(updates, replace = false) {
        const nextParams = new URLSearchParams(searchParams);
        Object.entries(updates).forEach(([key, value]) => {
            if (value === "" || value === null || value === undefined || (key === "page" && Number(value) <= 1)) {
                nextParams.delete(key);
            } else {
                nextParams.set(key, String(value));
            }
        });
        setSearchParams(nextParams, { replace });
    }

    useEffect(() => {
        if (searchParams.has("page") && page !== rawPage) {
            updateUrl({ page }, true);
        }
    }, [page, rawPage, searchParams]);

    const totalPages = Math.max(1, Math.ceil(total / LIMIT));

    useEffect(() => {
        if (!loading && page > totalPages) updateUrl({ page: totalPages }, true);
    }, [loading, page, totalPages]);

    function openAddForm() {
        setEditing(null);
        setFormOpen(true);
        setMessage("");
    }

    async function openEditForm(product) {
        setMessage("");
        try {
            const response = await api.get(`/products/${product.id}`);
            setEditing(response.data);
            setFormOpen(true);
        } catch (err) {
            setMessage(err.response?.data?.message || "Không tải được thông tin sản phẩm");
        }
    }

    async function saveProduct(data, setFieldErrors) {
        setSaving(true);
        try {
            if (editing) {
                await api.put(`/products/${editing.id}`, data);
                setMessage("Cập nhật sản phẩm thành công");
            } else {
                await api.post("/products", data);
                setMessage("Thêm sản phẩm thành công");
            }
            setFormOpen(false);
            setEditing(null);
            if (!editing && page !== 1) {
                updateUrl({ page: 1 });
            } else {
                reload();
            }
        } catch (err) {
            const responseData = err.response?.data;
            if (responseData?.field) {
                setFieldErrors((old) => ({ ...old, [responseData.field]: responseData.message }));
            } else {
                setFieldErrors((old) => ({ ...old, form: responseData?.message || "Lưu sản phẩm thất bại" }));
            }
        } finally {
            setSaving(false);
        }
    }

    async function deleteProduct() {
        if (!deleting) return;
        setDeletingNow(true);
        try {
            await api.delete(`/products/${deleting.id}`);
            setDeleting(null);
            setMessage("Xoá sản phẩm thành công");
            const remaining = total - 1;
            if (products.length === 1 && page > 1 && (page - 1) * LIMIT >= remaining) {
                updateUrl({ page: page - 1 });
            } else {
                reload();
            }
        } catch (err) {
            setMessage(err.response?.data?.message || "Xoá sản phẩm thất bại");
        } finally {
            setDeletingNow(false);
        }
    }

    return (
        <main className="container">
            <div className="toolbar">
                <h1>Sản phẩm</h1>
                <button type="button" className="add-button" data-testid="add-button" onClick={openAddForm}>Thêm sản phẩm</button>
            </div>

            {message && <p className="notice">{message}</p>}
            {categoryError && <p className="error-box">{categoryError}</p>}
            <section className="product-filters" aria-label="Tìm kiếm và lọc sản phẩm">
                <label>
                    Tìm theo tên hoặc SKU
                    <input
                        type="search"
                        data-testid="search-input"
                        value={q}
                        onChange={(event) => updateUrl({ q: event.target.value, page: 1 }, true)}
                    />
                </label>
                <label>
                    Danh mục
                    <select
                        data-testid="category-filter"
                        value={category}
                        onChange={(event) => updateUrl({ category: event.target.value, page: 1 })}
                    >
                        <option value="">Tất cả</option>
                        {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                </label>
                <label>
                    Trạng thái
                    <select
                        data-testid="status-filter"
                        value={status}
                        onChange={(event) => updateUrl({ status: event.target.value, page: 1 })}
                    >
                        <option value="">Tất cả</option>
                        <option value="active">Đang kinh doanh</option>
                        <option value="inactive">Ngừng kinh doanh</option>
                    </select>
                </label>
            </section>

            {loading ? <p className="state-message" data-testid="loading">Đang tải sản phẩm...</p> : error ? (
                <div className="error-box" data-testid="error-message">
                    <p>{error}</p>
                    <button type="button" data-testid="retry-button" onClick={reload}>Thử lại</button>
                </div>
            ) : products.length === 0 ? (
                <p className="state-message" data-testid="empty-state">Không có sản phẩm nào.</p>
            ) : (
                <ProductTable products={products} onEdit={openEditForm} onDelete={setDeleting} />
            )}

            {!loading && !error && (
                <div className="pagination" data-testid="pagination">
                    <span>Tổng {total} sản phẩm</span>
                    <div>
                        <button
                            type="button"
                            data-testid="page-prev"
                            onClick={() => updateUrl({ page: page - 1 })}
                            disabled={page === 1}
                        >
                            Trước
                        </button>
                        <span data-testid="page-current">{page} / {totalPages}</span>
                        <button
                            type="button"
                            data-testid="page-next"
                            onClick={() => updateUrl({ page: page + 1 })}
                            disabled={page === totalPages}
                        >
                            Sau
                        </button>
                    </div>
                </div>
            )}

            {formOpen && <ProductForm product={editing} categories={categories} onSubmit={saveProduct} onCancel={() => { setFormOpen(false); setEditing(null); }} saving={saving} />}
            <ConfirmDialog product={deleting} onCancel={() => setDeleting(null)} onConfirm={deleteProduct} deleting={deletingNow} />
        </main>
    );
}
