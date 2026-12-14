import Image from 'next/image'

export function ArticleCover({ src, title }: { src: string; title: string }) {
  // Banners include text and a logo at the edges of the 16:9 artwork.
  const frame = src.startsWith('/images/blog/banners/') ? 'aspect-video' : 'h-60 lg:h-100'

  return (
    <div className="article-reading-room__cover-wrap px-4 md:px-8 lg:px-30">
      <div className={`article-reading-room__cover relative w-full overflow-hidden rounded-2xl bg-bg-elevated ${frame}`}>
        <Image
          src={src}
          alt={title}
          fill
          sizes="(max-width: 1024px) 100vw, 1200px"
          className="object-cover"
          priority
        />
      </div>
    </div>
  )
}
