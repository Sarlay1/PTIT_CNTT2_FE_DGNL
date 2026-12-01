import { useCallback, useEffect, useState } from "react";
import api from "../api/axiosClient";

const LIMIT = 12;

export default function useProductSearch({ q, category, status, page }) {
    const normalizedQuery = q.trim();
    const [debouncedQuery, setDebouncedQuery] = useState(normalizedQuery);
    const [data, setData] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const timeoutId = setTimeout(() => setDebouncedQuery(normalizedQuery), 300);
        return () => clearTimeout(timeoutId);
    }, [normalizedQuery]);

    useEffect(() => {
        if (debouncedQuery !== normalizedQuery) {
            setLoading(true);
            setError("");
            return undefined;
        }

        const controller = new AbortController();
        let active = true;

        async function loadProducts() {
            setLoading(true);
            setError("");

            try {
                const response = await api.get("/products", {
                    params: {
                        ...(debouncedQuery ? { q: debouncedQuery } : {}),
                        ...(category ? { category } : {}),
                        ...(status ? { status } : {}),
                        page,
                        limit: LIMIT,
                    },
                    signal: controller.signal,
                });
                if (active) {
                    setData(response.data.data);
                    setTotal(response.data.total);
                }
            } catch (err) {
                if (active && err.code !== "ERR_CANCELED") {
                    setError(err.response?.data?.message || "Không thể tải danh sách sản phẩm");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProducts();
        return () => {
            active = false;
            controller.abort();
        };
    }, [debouncedQuery, normalizedQuery, category, status, page, refreshKey]);

    const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

    return { data, total, loading, error, reload };
}
