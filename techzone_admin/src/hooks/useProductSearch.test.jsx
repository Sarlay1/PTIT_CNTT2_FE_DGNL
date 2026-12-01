import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "../api/axiosClient";
import useProductSearchAI from "../ai/useProductSearch_ai";
import useProductSearch from "./useProductSearch";

vi.mock("../api/axiosClient", () => ({
    default: { get: vi.fn() },
}));

describe("useProductSearch", () => {
    let requests;

    beforeEach(() => {
        vi.useFakeTimers();
        requests = [];
        api.get.mockImplementation((_url, config) => new Promise((resolve) => {
            requests.push({ config, resolve });
        }));
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it("debounces keywords, aborts the previous request, and ignores its late result", async () => {
        const { result, rerender } = renderHook(
            ({ q }) => useProductSearch({ q, category: "", status: "", page: 1 }),
            { initialProps: { q: "" } },
        );

        expect(api.get).toHaveBeenCalledTimes(1);
        const oldRequest = requests[0];
        rerender({ q: "dien" });

        expect(oldRequest.config.signal.aborted).toBe(true);
        act(() => vi.advanceTimersByTime(299));
        expect(api.get).toHaveBeenCalledTimes(1);
        act(() => vi.advanceTimersByTime(1));
        expect(api.get).toHaveBeenCalledTimes(2);
        expect(requests[1].config.params.q).toBe("dien");

        const newestProduct = { id: 2, name: "Điện thoại mới" };
        await act(async () => {
            requests[1].resolve({ data: { data: [newestProduct], total: 1 } });
        });
        await act(async () => {
            oldRequest.resolve({ data: { data: [{ id: 1, name: "Kết quả cũ" }], total: 1 } });
        });

        expect(result.current.data).toEqual([newestProduct]);
    });

    it("reproduces the AI hook showing stale results when responses arrive out of order", async () => {
        const { result, rerender } = renderHook(
            ({ q }) => useProductSearchAI({ q, category: "", status: "", page: 1 }),
            { initialProps: { q: "dien" } },
        );
        const slowSearch = requests[0];

        rerender({ q: "laptop" });
        const fastSearch = requests[1];
        const laptopProduct = { id: 2, name: "Laptop đúng từ khóa mới" };
        const phoneProduct = { id: 1, name: "Điện thoại từ từ khóa cũ" };

        await act(async () => {
            fastSearch.resolve({ data: { data: [laptopProduct], total: 1 } });
        });
        expect(result.current.data).toEqual([laptopProduct]);

        await act(async () => {
            slowSearch.resolve({ data: { data: [phoneProduct], total: 1 } });
        });
        expect(result.current.data).toEqual([phoneProduct]);
    });
});
