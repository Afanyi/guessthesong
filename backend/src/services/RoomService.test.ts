import { describe, it, expect, vi, beforeEach } from "vitest";
import { RoomService, JoinRoomError } from "./RoomService";
import type { Database } from "../database";
import { RoomFlowManager } from "./RoomFlowManager";

describe("deleteRoom", () => {
    it("returns when room doesn't exist", async () => {
        const database = { query: { room: { findFirst: vi.fn().mockResolvedValue(null) } } };
        const manager = {};
        const service = new RoomService(
            database as unknown as Database,
            manager as RoomFlowManager
        );

        const result = await service.deleteRoom("room-id", "user-id");
        expect(result).toEqual({ ok: false, msg: "Room not found" });
    });
});
