
import { notFound } from "next/navigation";
import { getBook } from "@/lib/data";
import { formatLKR } from "@/lib/utils";
import Image from "next/image";
import MediaGallery from "@/components/MediaGallery";

export default async function BookDetail({
  params,
}: {
  params: { id: string };
}) {
  const b = await getBook(params.id);
  if (!b) notFound();

  const phone = (b.seller_phone || "").replace(/\D/g, "");
  const wa = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(
        `Hi, I'm interested in ${b.title}. Is it still available?`
      )}`
    : "#";

  const images = Array.from(
    new Set(
      [b.image_url, ...(Array.isArray(b.image_urls) ? b.image_urls : [])]
        .filter((url): url is string => typeof url === "string" && url.length > 0)
    )
  );

  return (
    <main className="container py-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-5">
          <MediaGallery
            images={images}
            videoUrl={b.video_url || ""}
            title={b.title}
          />
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-[#77907c]">
            {b.category || "Book"} · {b.condition}
          </p>

          <h1 className="mt-3 text-4xl font-black">{b.title}</h1>

          <p className="mt-2 text-lg text-[#738078]">
            by {b.author || "Unknown author"}
          </p>

          <p className="mt-6 text-3xl font-black text-[#47765c]">
            {formatLKR(b.price)}
          </p>

          <p className="mt-5 leading-7 text-[#65736a]">
            {b.description || "No description provided."}
          </p>

          <div className="mt-7 rounded-2xl bg-white p-5">
            <p className="font-bold">Seller information</p>
            <p className="mt-2">{b.seller_name || "Book seller"}</p>
            <p className="text-sm text-[#738078]">
              {b.district || "Sri Lanka"}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <a className="btn" href={wa} target="_blank" rel="noreferrer">
                WhatsApp seller
              </a>

              {phone && (
                <a className="btn secondary" href={`tel:+${phone}`}>
                  Call seller
                </a>
              )}
            </div>
          </div>

          <ReportForm bookId={b.id} />
        </div>
      </div>
    </main>
  );
}

function ReportForm({ bookId }: { bookId: string }) {
  return (
    <form
      action="/api/reports"
      method="post"
      className="mt-6 flex gap-2"
    >
      <input type="hidden" name="book_id" value={bookId} />
      <input
        className="field"
        name="reason"
        placeholder="Report reason (optional)"
        required
      />
      <button className="btn secondary" type="submit">
        Report
      </button>
    </form>
  );
}
