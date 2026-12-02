import Link from "next/link";
import { ResilienceLab } from "@/components/guardian/resilience-lab";

export default function ResilienceDemoPage() {
  return <main className="min-h-screen">
    <div className="mx-auto max-w-5xl px-5 pt-5 sm:px-8">
      <Link href="/" className="text-sm font-semibold underline">Back to ReliefMesh</Link>
    </div>
    <ResilienceLab />
  </main>;
}
