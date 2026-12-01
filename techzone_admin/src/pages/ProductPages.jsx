import { useCallback, useEffect, useState } from "react";
import api from "../api/axiosClient";
import ProductTable from "../components/ProductTable";
import ProductForm from "../components/ProductForm";
import ConfirmDialog from "../components/ConfirmDialog";

const LIMIT = 12;

export default function ProductPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingNow, setDeletingNow] = useState(false);
    const [message, setMessage] = useState("");

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await api.get(`/products?page=${page}&limit=${LIMIT}`);
            setProducts(response.data.data);
            setTotal(response.data.total);
        } catch (err) {
            setError(err.response?.data?.message || "Không thể tải danh sách sản phẩm");
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    useEffect(() => {
        api.get("/categories")
            .then((response) => setCategories(response.data))
            .catch(() => setError("Không thể tải danh mục sản phẩm"));
    }, []);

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
                setPage(1);
            } else {
                await loadProducts();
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
                setPage(page - 1);
            } else {
                await loadProducts();
            }
        } catch (err) {
            setMessage(err.response?.data?.message || "Xoá sản phẩm thất bại");
        } finally {
            setDeletingNow(false);
        }
    }

    const totalPages = Math.max(1, Math.ceil(total / LIMIT));

    return (
        <main className="container">
            <div className="toolbar">
                <h1>Sản phẩm</h1>
                <button type="button" className="add-button" data-testid="add-button" onClick={openAddForm}>Thêm sản phẩm</button>
            </div>

            {message && <p className="notice">{message}</p>}
            {loading ? <p className="state-message">Đang tải sản phẩm...</p> : error ? (
                <div className="error-box"><p>{error}</p><button type="button" onClick={loadProducts}>Thử lại</button></div>
            ) : products.length === 0 ? <p className="state-message">Không có sản phẩm nào.</p> : (
                <>
                    <ProductTable products={products} onEdit={openEditForm} onDelete={setDeleting} />
                    <div className="pagination">
                        <span>Tổng {total} sản phẩm</span>
                        <div>
                            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Trước</button>
                            <span>Trang {page}/{totalPages}</span>
                            <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Sau</button>
                        </div>
                    </div>
                </>
            )}

            {formOpen && <ProductForm product={editing} categories={categories} onSubmit={saveProduct} onCancel={() => { setFormOpen(false); setEditing(null); }} saving={saving} />}
            <ConfirmDialog product={deleting} onCancel={() => setDeleting(null)} onConfirm={deleteProduct} deleting={deletingNow} />
        </main>
    );
}
