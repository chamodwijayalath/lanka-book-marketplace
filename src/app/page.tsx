import Link from "next/link";
import BookCard from "@/components/BookCard";
import { getBooks } from "@/lib/data";
export const revalidate = 60;
export default async function Home() {
  const books = await getBooks();
  return <main>
    <section className="bg-[#e9eee6] py-16 md:py-24">
      <div className="container grid items-center gap-10 md:grid-cols-[1.15fr_.85fr]">
        <div><p className="mb-4 text-sm font-bold uppercase tracking-[.2em] text-[#66836e]">Read more · Spend less · Share stories</p>
          <h1 className="max-w-2xl text-4xl font-black leading-tight md:text-6xl">Give good books a <span className="text-[#47765c]">second chapter.</span></h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-[#64736a]">Discover affordable pre-loved books from readers across Sri Lanka.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="btn" href="/books">Explore books</Link><Link className="btn secondary" href="/sell">Sell a book</Link></div>
        </div>
        <div className="card flex min-h-64 items-center justify-center bg-[#f7f5ef] p-8 text-center"><div><div className="text-7xl">📚</div><p className="mt-4 text-xl font-bold">A little less waste.<br/>A lot more stories.</p><p className="mt-2 text-sm text-[#78847c]">Buy · Sell · Re-read</p></div></div>
      </div>
    </section>
    <section className="container py-14"><div className="mb-7 flex items-end justify-between"><div><p className="text-sm font-bold uppercase tracking-widest text-[#7b927f]">Fresh finds</p><h2 className="mt-2 text-3xl font-extrabold">Recently listed books</h2></div><Link className="font-bold text-[#47765c]" href="/books">View all →</Link></div>
      {books.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{books.slice(0,8).map(book=><BookCard key={book.id} book={book}/>)}</div> : <div className="card p-10 text-center"><p className="text-4xl">🌱</p><h3 className="mt-3 text-xl font-bold">Your next favourite book starts here</h3><p className="mt-2 text-[#738078]">No listings yet. Add the first book to your marketplace.</p><Link className="btn mt-5" href="/sell">List a book</Link></div>}
    </section>
    <section className="container pb-10"><div className="card grid gap-4 bg-[#315740] p-8 text-white md:grid-cols-[1fr_auto] md:items-center"><div><h2 className="text-2xl font-extrabold">Have books waiting for a new reader?</h2><p className="mt-2 text-white/75">List them in a few minutes and connect directly with buyers.</p></div><Link className="rounded-full bg-white px-5 py-3 font-bold text-[#315740]" href="/sell">Start selling</Link></div></section>
  </main>;
}