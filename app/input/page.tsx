import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import InputClient from "../components/InputClient";

export default async function InputPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/")
  }

  return <InputClient session={session} />
}
