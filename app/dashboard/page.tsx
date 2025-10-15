import { CalculatorWithHistory } from "@/components/calculator"

export default function Page() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 h-full">
        <div className="flex-1 px-4 lg:px-6">
          <CalculatorWithHistory />
        </div>
      </div>
    </div>
  )
}