import BookCard from "@/components/BookCard";
import { getBooks } from "@/lib/data";
export default async function BooksPage({searchParams}:{searchParams: {q?:string; category?:string; district?:string}}) {
 const books=await getBooks({q:searchParams.q,category:searchParams.category,district:searchParams.district});
 return <main className="container py-12"><h1 className="text-3xl font-black">Explore books</h1><p className="mt-2 text-[#738078]">Find your next read from sellers around Sri Lanka.</p>
 <form className="card mt-7 grid gap-3 p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
 <input className="field" name="q" defaultValue={searchParams.q} placeholder="Search title, author or ISBN"/>
 <select className="field" name="category" defaultValue={searchParams.category||""}><option value="">All categories</option>{["Fiction","Education","Children","Business","Technology","Biography","Other"].map(x=><option key={x}>{x}</option>)}</select>
 <select className="field" name="district" defaultValue={searchParams.district||""}><option value="">All districts</option>{["Colombo","Gampaha","Kalutara","Kandy","Galle","Matara","Kurunegala","Jaffna","Other"].map(x=><option key={x}>{x}</option>)}</select>
 <button className="btn">Search</button></form>
 <p className="my-6 text-sm text-[#738078]">{books.length} book(s) found</p>
 {books.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{books.map(b=><BookCard key={b.id} book={b}/>)}</div>:<div className="card p-10 text-center text-[#738078]">No books match your search. Try another keyword or filter.</div>}</main>;
}