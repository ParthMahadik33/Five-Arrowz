import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { HOTEL_INFO } from "@/lib/hotel-data";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#211710] text-[#F6F0E6] flex flex-col items-center justify-center px-6 py-24 text-center">
      <Link href="/" className="mb-10 inline-block">
        <Image
          src="/assets/images/logo.png"
          alt={HOTEL_INFO.name}
          width={140}
          height={110}
          className="h-16 w-auto object-contain"
        />
      </Link>
      <p className="text-xs uppercase tracking-[0.32em] text-[#D9AD56] mb-4">
        Page Not Found
      </p>
      <h1 className="font-editorial text-5xl sm:text-6xl font-normal text-[#F6F0E6] mb-6 heading-balance">
        This page is unavailable
      </h1>
      <p className="text-sm sm:text-base text-[#A99A8A] max-w-md mb-10 leading-relaxed body-pretty">
        The address you requested could not be found. Return to Five Arrowz
        Hotel to explore rooms, amenities, and direct booking enquiries.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-3 bg-[#D9AD56] text-[#211710] px-6 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 hover:bg-[#E9C77D]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Return to Homepage
      </Link>
    </main>
  );
}
