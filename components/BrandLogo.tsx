import Link from "next/link";
import { GraduationCap } from "lucide-react";

interface BrandLogoProps {
  href?: string;
}

export function BrandLogo({ href = "/" }: BrandLogoProps) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="GigsKampus Beranda">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[#ffad45]">
        <GraduationCap size={27} strokeWidth={2.3} />
      </span>
      <span className="text-[21px] font-black tracking-[-1.1px] text-white">
        Gigs<span className="text-[#4c83ff]">Kampus</span>
      </span>
    </Link>
  );
}
