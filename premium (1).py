"""Yordamchi premium emoji yordamchi moduli.

Telegram custom emoji identifikatorlarini saqlaydi va Web App uchun sticker faylini
proxy qiladi. Middleware ataylab minimal: Telegram Bot API custom emoji entitylarini
bevosita yuborishni qo'llab-quvvatlaydi.
"""
from __future__ import annotations

import json
import logging
from pathlib import Path
from io import BytesIO

from aiohttp import web

log = logging.getLogger("yordamchi.premium")


class PremiumEmoji:
    def __init__(self, map_path: str | Path, cache_dir: str | Path):
        self.map_path = Path(map_path)
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.map: dict[str, str] = {}
        self._load()

    def _load(self) -> None:
        try:
            data = json.loads(self.map_path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                self.map = {str(k): str(v) for k, v in data.items() if k and v}
        except FileNotFoundError:
            self.map = {}
        except Exception:
            log.exception("Premium emoji xaritasini o'qib bo'lmadi")
            self.map = {}

    def save(self) -> None:
        self.map_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.map_path.with_suffix(self.map_path.suffix + ".tmp")
        tmp.write_text(json.dumps(self.map, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(self.map_path)

    def learn(self, text: str, entities) -> list[tuple[str, str]]:
        learned: list[tuple[str, str]] = []
        if not text or not entities:
            return learned
        for entity in entities:
            if getattr(entity, "type", None) != "custom_emoji":
                continue
            emoji_id = getattr(entity, "custom_emoji_id", None)
            offset = getattr(entity, "offset", None)
            length = getattr(entity, "length", None)
            if not emoji_id or offset is None or length is None:
                continue
            emoji = text.encode("utf-16-le")[offset * 2:(offset + length) * 2].decode("utf-16-le", errors="ignore")
            if emoji:
                self.map[emoji] = str(emoji_id)
                learned.append((emoji, str(emoji_id)))
        if learned:
            self.save()
        return learned

    async def file_response(self, bot, emoji_id: str):
        """Telegram custom emoji stickerini Web App uchun qaytaradi."""
        try:
            stickers = await bot.get_custom_emoji_stickers(custom_emoji_ids=[str(emoji_id)])
            if not stickers:
                return web.Response(status=404, text="Emoji topilmadi")
            sticker = stickers[0]
            file = await bot.get_file(sticker.file_id)
            buffer = BytesIO()
            await bot.download_file(file.file_path, destination=buffer)
            suffix = (file.file_path or "").lower()
            if suffix.endswith(".webm"):
                content_type = "video/webm"
            elif suffix.endswith(".tgs"):
                content_type = "application/x-tgsticker"
            else:
                content_type = "image/webp"
            return web.Response(
                body=buffer.getvalue(),
                content_type=content_type,
                headers={"Cache-Control": "public, max-age=86400"},
            )
        except Exception:
            log.exception("Custom emoji faylini olishda xato: %s", emoji_id)
            return web.Response(status=404, text="Emoji fayli mavjud emas")


class PremiumMiddleware:
    """Aiogram request middleware; Telegram custom emoji entitylarini o'zgartirmaydi."""

    def __init__(self, emoji: PremiumEmoji):
        self.emoji = emoji

    async def __call__(self, make_request, bot, method):
        return await make_request(bot, method)
