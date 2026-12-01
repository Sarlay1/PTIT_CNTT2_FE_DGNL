import { categoryNames } from "../data/sample";
import { formatPrice } from "../utils/format";
export default function ProductRow({ product, onEdit, onDelete }) {
    const isActive = product.status === "active";
    const isOutOfStock = product.stock === 0;

    return (
        <tr data-testid="product-row">
            <td data-label="Tên">{product.name}</td>

            <td data-label="SKU">{product.sku}</td>

            <td data-label="Danh mục">{categoryNames[product.category]}</td>

            <td data-label="Giá">{formatPrice(product.price)}</td>

            <td data-label="Tồn kho">
                {isOutOfStock ? (
                    <span className="out-of-stock">Hết hàng</span>
                ) : (
                    product.stock
                )}
            </td>

            <td data-label="Trạng thái">
        <span
            data-testid="product-status"
            className={
                isActive ? "status status-active" : "status status-inactive"
            }
        >
          {isActive ? "Đang bán" : "Ngừng bán"}
        </span>
            </td>

            <td data-label="Thao tác">
                <div className="actions">
                    <button
                        type="button"
                        className="edit-button"
                        data-testid="edit-button"
                        onClick={() => onEdit?.(product)}
                    >
                        Sửa
                    </button>

                    <button
                        type="button"
                        className="delete-button"
                        data-testid="delete-button"
                        onClick={() => onDelete?.(product)}

                    >
                        Xoá
                    </button>
                </div>
            </td>
        </tr>
    );
}