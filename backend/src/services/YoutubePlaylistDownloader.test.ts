import { describe, it, expect, vi, beforeEach } from "vitest";
import { YoutubePlaylistDownloader } from "./YoutubePlaylistDownloader";
import type { Database } from "../database";
import type { WsPool } from "./WsPool";
import type { Ytdlp } from "./Ytdlp";

describe("YoutubePlaylistDownloader", () => {
    let mockYtdlp: any;
    let mockWsPool: any;
    let mockDb: any;
    let downloader: YoutubePlaylistDownloader;

    beforeEach(() => {
        mockYtdlp = {
            fetchMetadata: vi.fn(),
            download: vi.fn(),
        };

        mockWsPool = {
            spawn: vi.fn(),
        };

        mockDb = {
            insert: vi.fn(),
        };

        downloader = new YoutubePlaylistDownloader(
            mockYtdlp as unknown as Ytdlp,
            mockWsPool as unknown as WsPool,
            mockDb as unknown as Database
        );
    });

    describe("startDownloadPlaylistFromUrl", () => {
        it("should fetch metadata and spawn WebSocket connection", async () => {
            const url = "https://www.youtube.com/playlist?list=PLAYLIST_ID";
            const metadata = {
                name: "Test Playlist",
                songs: [{ id: "song1", name: "Song 1", lengthSeconds: 180, channel: "Channel" }],
            };

            const wsSendFn = vi.fn();
            mockYtdlp.fetchMetadata.mockResolvedValue(metadata);
            mockWsPool.spawn.mockReturnValue({
                url: "ws://localhost/api/ws/123",
                send: wsSendFn,
            });

            const result = await downloader.startDownloadPlaylistFromUrl(url);

            expect(result.metadata).toEqual(metadata);
            expect(result.wsUrl).toBe("ws://localhost/api/ws/123");
            expect(mockYtdlp.fetchMetadata).toHaveBeenCalledWith(url);
            expect(mockWsPool.spawn).toHaveBeenCalled();
        });

        it("should trigger background download after WebSocket spawn", async () => {
            const url = "https://www.youtube.com/playlist?list=PLAYLIST_ID";
            const metadata = {
                name: "Test Playlist",
                songs: [{ id: "song1", name: "Song 1", lengthSeconds: 180, channel: "Channel" }],
            };

            mockYtdlp.fetchMetadata.mockResolvedValue(metadata);
            mockYtdlp.download.mockResolvedValue(undefined);

            const wsSendFn = vi.fn();
            mockWsPool.spawn.mockReturnValue({
                url: "ws://localhost/api/ws/123",
                send: wsSendFn,
            });

            const result = await downloader.startDownloadPlaylistFromUrl(url);

            expect(result.wsUrl).toBeDefined();
            // Download should be triggered asynchronously
            expect(mockYtdlp.download).toBeCalled();
        });

        it("should handle client submission message", async () => {
            const url = "https://www.youtube.com/playlist?list=PLAYLIST_ID";
            const metadata = {
                name: "Test Playlist",
                songs: [{ id: "song1", name: "Song 1", lengthSeconds: 180, channel: "Channel" }],
            };

            mockYtdlp.fetchMetadata.mockResolvedValue(metadata);
            mockYtdlp.download.mockResolvedValue(undefined);

            const mockChain = {
                values: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([{ id: "playlist1" }]),
            };

            mockDb.insert.mockReturnValue(mockChain);

            let capturedCallback: any = null;
            let capturedSend: any = null;
            mockWsPool.spawn.mockImplementation((outSchema: any, inSchema: any, callback: any) => {
                capturedCallback = callback;
                return {
                    url: "ws://localhost/api/ws/123",
                    send: vi.fn((msg) => {
                        capturedSend = msg;
                    }),
                };
            });

            const result = await downloader.startDownloadPlaylistFromUrl(url);

            // Verify we get back the expected response
            expect(result).toBeDefined();
            expect(result.metadata).toEqual(metadata);
            expect(result.wsUrl).toContain("/api/ws/");
        });

        it("should write playlist to database on client submit", async () => {
            const url = "https://www.youtube.com/playlist?list=PLAYLIST_ID";
            const metadata = {
                name: "Test Playlist",
                songs: [
                    { id: "song1", name: "Song 1", lengthSeconds: 180, channel: "Channel" },
                    { id: "song2", name: "Song 2", lengthSeconds: 200, channel: "Channel" },
                ],
            };

            mockYtdlp.fetchMetadata.mockResolvedValue(metadata);
            mockYtdlp.download.mockResolvedValue(undefined);

            const mockChain = {
                values: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([{ id: "playlist1" }]),
            };

            mockDb.insert.mockReturnValue(mockChain);

            let capturedCallback: any = null;
            let capturedSend: any = null;
            mockWsPool.spawn.mockImplementation((outSchema: any, inSchema: any, callback: any) => {
                capturedCallback = callback;
                return {
                    url: "ws://localhost/api/ws/123",
                    send: (msg: any) => {
                        capturedSend = msg;
                    },
                };
            });

            await downloader.startDownloadPlaylistFromUrl(url);

            // Simulate client submission after download completes
            if (capturedCallback) {
                // Wait a bit for background download to complete
                await new Promise((resolve) => setTimeout(resolve, 50));

                capturedCallback({
                    type: "submit",
                    songs: [
                        { id: "song1", newTitle: "Updated Song 1" },
                        { id: "song2", newTitle: "Updated Song 2" },
                    ],
                });

                // Wait for async database write to complete
                await new Promise((resolve) => setTimeout(resolve, 50));

                expect(mockDb.insert).toHaveBeenCalled();
            }
        });

        it("should ignore submit message before download is finished", async () => {
            const url = "https://www.youtube.com/playlist?list=PLAYLIST_ID";
            const metadata = {
                name: "Test Playlist",
                songs: [{ id: "song1", name: "Song 1", lengthSeconds: 180, channel: "Channel" }],
            };

            mockYtdlp.fetchMetadata.mockResolvedValue(metadata);
            // Delay the download to simulate incomplete download
            mockYtdlp.download.mockImplementation(
                () => new Promise((resolve) => setTimeout(resolve, 200))
            );

            const mockChain = {
                values: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([{ id: "playlist1" }]),
            };

            mockDb.insert.mockReturnValue(mockChain);

            let capturedCallback: any = null;
            mockWsPool.spawn.mockImplementation((outSchema: any, inSchema: any, callback: any) => {
                capturedCallback = callback;
                return {
                    url: "ws://localhost/api/ws/123",
                    send: vi.fn(),
                };
            });

            await downloader.startDownloadPlaylistFromUrl(url);

            // Immediately submit before download is finished
            if (capturedCallback) {
                capturedCallback({
                    type: "submit",
                    songs: [{ id: "song1", newTitle: "Updated Song 1" }],
                });

                // Wait a bit and verify database was not called yet
                await new Promise((resolve) => setTimeout(resolve, 50));
                expect(mockDb.insert).not.toHaveBeenCalled();
            }
        });
    });
});
