import CalculatorDashboard from "@/components/calculator-dashboard";

export default function Home() {
  return (
    <div className="h-screen bg-zinc-50 dark:bg-zinc-950 overflow-hidden flex flex-col w-full">
      <main className="flex-1 w-full">
        <CalculatorDashboard />
      </main>
    </div>
  );
}
