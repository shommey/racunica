import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  className?: string;
}

export const Logo = ({ className }: LogoProps) => {
  return (
    <Link
      href="/"
      className={`flex items-center gap-3 transition-opacity hover:opacity-80 ${className ?? ""}`}
    >
      <div className="bg-primary rounded-lg p-2">
        <Image
          src="/icon-192.png"
          alt="Računica"
          width={24}
          height={24}
          className="h-6 w-6"
        />
      </div>
      <h1 className="text-slate text-xl font-bold sm:text-2xl dark:text-white/70">
        Računi<span className="text-primary">ca</span>
      </h1>
    </Link>
  );
};
