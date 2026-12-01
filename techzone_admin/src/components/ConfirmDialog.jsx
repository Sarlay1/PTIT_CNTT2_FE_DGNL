export default function ConfirmDialog({ product, onCancel, onConfirm, deleting }) {
  if (!product) return null;
  return (
    <div className="modal-backdrop">
      <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
        <h2 id="delete-title">Xác nhận xoá</h2>
        <p>Bạn có chắc chắn muốn xoá sản phẩm <strong>{product.name}</strong> không?</p>
        <div className="modal-actions">
          <button type="button" className="cancel-button" onClick={onCancel} disabled={deleting}>Huỷ</button>
          <button type="button" className="delete-button" onClick={onConfirm} disabled={deleting}>{deleting ? "Đang xoá..." : "Xoá sản phẩm"}</button>
        </div>
      </section>
    </div>
  );
}
