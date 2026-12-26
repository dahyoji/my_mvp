"use client";

import Link from "next/link";
import { toast } from "sonner";
import { QuestionLabel } from "@/components/question-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Toaster } from "@/components/ui/sonner";

// 선택지 줄: 테두리 없이, 고른 줄만 연한 주색 바탕 (docs/design.md)
const row =
  "flex h-12 cursor-pointer items-center gap-4 rounded-lg px-4 has-data-[state=checked]:bg-selected";

// 묶음: 박스 없이 소제목과 내용. 제목과 내용 사이 16px, 묶음 사이 48px.
function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Choices({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="flex flex-col gap-4">
      <QuestionLabel>{title}</QuestionLabel>
      <RadioGroup defaultValue={items[0]} aria-label={title}>
        {items.map((label) => (
          <label key={label} className={row}>
            <RadioGroupItem value={label} />
            {label}
          </label>
        ))}
      </RadioGroup>
    </section>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-3xl font-bold">{value}</span>
    </div>
  );
}

export function Lab() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-12 p-6">
      <header className="flex flex-col items-start gap-2">
        <Button variant="ghost" asChild className="-ml-2.5">
          <Link href="/">← 뒤로</Link>
        </Button>
        <h1 className="text-3xl font-bold">점심 정하기</h1>
        <div className="flex gap-2">
          <Badge variant="done">정해짐</Badge>
          <Badge variant="outline">마감 전</Badge>
        </div>
      </header>

      <Choices title="점심" items={["김밥", "국수", "당근을 흔들어주세요"]} />
      <Choices title="간식" items={["빵", "떡"]} />

      <div className="flex gap-12">
        <Summary label="고른 사람" value="6명" />
        <Summary label="빠지는 사람" value="1명" />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>이름</TableHead>
            <TableHead className="text-center">김밥</TableHead>
            <TableHead className="text-center">국수</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>지민</TableCell>
            <TableCell className="text-center">○</TableCell>
            <TableCell>
              <span className="sr-only">없음</span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Group title="입력칸과 버튼">
        <div className="flex flex-col gap-2">
          <Input aria-label="이름" placeholder="이름 (별명도 괜찮아요)" className="h-10" />
          <Input aria-label="잘못 입력한 칸" aria-invalid defaultValue="잘못 입력한 칸" className="h-10" />
          <p className="text-xs text-destructive">이름은 1~20자로 적어 주세요.</p>
          <Input aria-label="비활성 칸" disabled placeholder="비활성 칸" className="h-10" />
        </div>
        <div className="flex flex-col gap-2">
          <Button className="h-12" onClick={() => toast("보냈어요")}>
            보내기 (누르면 토스트)
          </Button>
          <Button className="h-12" disabled>
            비활성 버튼
          </Button>
          <Button variant="ghost" className="h-12">
            보조 버튼
          </Button>
        </div>
      </Group>

      <Toaster theme="light" />
    </main>
  );
}
