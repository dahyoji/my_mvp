import { RETENTION_NOTICE } from "@/lib/retention";
import { CreateForm } from "./create-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <h1 className="mb-6 text-2xl font-semibold">정할 일 만들기</h1>
      <CreateForm />
      <p className="mt-4 text-sm">{RETENTION_NOTICE}</p>
    </main>
  );
}
