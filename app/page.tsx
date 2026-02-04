import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Welcome from "./components/Welcome";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });

  return <Welcome session={session} />;
}