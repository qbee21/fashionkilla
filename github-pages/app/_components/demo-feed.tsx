"use client";

/* Remote demo imagery is rendered directly because the Pages build has no image server. */
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";

const posts = [
  { id: "1", author: "voidatelier", caption: "Тихая геометрия и ручная сборка.", likes: 318, image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85", top: true },
  { id: "2", author: "niti.studio", caption: "Хендмейд-сумка из переработанного текстиля.", likes: 146, image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85" },
  { id: "3", author: "forma.local", caption: "Новая капсула: свободный крой и честные материалы.", likes: 204, image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85" },
  { id: "4", author: "hands.and.clay", caption: "Авторские детали, сделанные небольшим тиражом.", likes: 97, image: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=85" },
  { id: "5", author: "sever.wear", caption: "Многослойный образ для холодного города.", likes: 181, image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=85" },
  { id: "6", author: "mono.lab", caption: "Форма, которую хочется носить каждый день.", likes: 126, image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85" },
];

export function DemoFeed({ likedOnly = false }: { likedOnly?: boolean }) {
  const [liked, setLiked] = useState<Record<string, boolean>>({ "1": true, "3": true, "5": true });
  const visiblePosts = likedOnly ? posts.filter((post) => liked[post.id]) : posts;

  return (
    <div className="masonry-grid">
      {visiblePosts.map((post) => {
        const isLiked = Boolean(liked[post.id]);
        return (
          <article key={post.id} className={`masonry-card group${post.top ? " masonry-card--weekly-top" : ""}`}>
            <div className="masonry-card__media"><img src={post.image} alt={post.caption} className="masonry-card__image" loading="lazy" decoding="async" /></div>
            <div className="masonry-card__body">
              {post.top ? <span className="masonry-card__weekly-badge"><Sparkles size={12} aria-hidden="true" /> Топ недели</span> : null}
              <Link href="/u/demo" className="text-sm font-semibold text-ink hover:underline">@{post.author}</Link>
              <p className="mt-1 text-sm leading-[1.35] text-muted-ink">{post.caption}</p>
              <div className="mt-2 flex items-center gap-1 border-t border-line/70 pt-2">
                <button type="button" onClick={() => setLiked((current) => ({ ...current, [post.id]: !current[post.id] }))} className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold ${isLiked ? "bg-accent-secondary text-accent" : "text-muted-ink"}`} aria-label={isLiked ? "Убрать лайк" : "Поставить лайк"}>
                  <Heart size={16} fill={isLiked ? "currentColor" : "none"} aria-hidden="true" />{post.likes + (isLiked ? 1 : 0)}
                </button>
                <span className="inline-flex h-8 items-center gap-1 px-2 text-xs font-semibold text-muted-ink"><MessageCircle size={16} aria-hidden="true" />{Math.floor(post.likes / 12)}</span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
