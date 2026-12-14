import { redirect } from "next/navigation";

export default function Signup() {
  redirect("/account?mode=signup");
}
