import type { Metadata } from "next";
import { HomeLink } from "@/components/home-link";
import { CreateForm } from "./create-form";

export const metadata: Metadata = { title: "정할 일 만들기" };

export default function NewPollPage() {
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <HomeLink />
      <h1 className="mb-12 text-3xl font-bold">정할 일 만들기</h1>
      <CreateForm />
    </main>
  );
}
