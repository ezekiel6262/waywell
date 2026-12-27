import type { Metadata } from "next";
import { getClinic } from "@/lib/db";
import { isUuid } from "@/lib/types";
import AddForm from "./add-form";

export const metadata: Metadata = { title: "Add a notice" };
export default async function AddPage({ searchParams }: { searchParams: Promise<{ clinic?: string }> }) {
  const { clinic } = await searchParams;
  return (<>
    <div className="tight"><h1>Add a notice</h1><p>Take a photo of the sign on the clinic&apos;s door or wall. We turn it into a clear card.</p></div>
    <AddForm clinic={isUuid(clinic) ? await getClinic(clinic) : null} />
  </>);
}
