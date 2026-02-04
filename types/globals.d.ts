import { auth } from "@/lib/auth";

declare global {
    type Session = typeof auth.$Infer.Session;
}