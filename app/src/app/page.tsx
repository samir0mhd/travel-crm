import { supabase } from "@/lib/supabase";

type Deal = {
  id: number;
  title: string;
  stage: string;
  deal_value: number | null;
  next_activity_at: string | null;
  next_activity_type: string | null;
};

const stages = [
  "NEW_LEAD",
  "QUOTE_SENT",
  "ENGAGED",
  "FOLLOW_UP",
  "DECISION_PENDING",
  "BOOKED",
];

export default async function HomePage() {
  const { data: deals, error } = await supabase
    .from("deals")
    .select(
      "id, title, stage, deal_value, next_activity_at, next_activity_type"
    )
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <main className="min-h-screen bg-[#0f172a] text-white p-8">
        <h1 className="text-2xl font-bold text-red-400">Supabase Error</h1>
        <pre className="mt-4 rounded-xl bg-black/20 p-4 text-sm text-red-300">
          {error.message}
        </pre>
      </main>
    );
  }

  const safeDeals = (deals ?? []) as Deal[];

  const groupedDeals = stages.map((stage) => ({
    stage,
    deals: safeDeals.filter((deal) => deal.stage === stage),
  }));

  const pipelineValue = safeDeals.reduce(
    (sum, deal) => sum + (deal.deal_value ?? 0),
    0
  );

  const bookedCount = safeDeals.filter((d) => d.stage === "BOOKED").length;

  return (
    <main className="min-h-screen bg-[#0f172a] text-white">
      <div className="flex min-h-screen">
        <aside className="w-64 bg-[#111827] border-r border-white/10 p-5">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-cyan-400">
              MHD CRM
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Travel Sales Command Centre
            </p>
          </div>

          <nav className="space-y-2">
            <div className="rounded-xl bg-cyan-500/20 px-4 py-3 text-cyan-300 font-medium">
              Deals Pipeline
            </div>
            <div className="rounded-xl px-4 py-3 text-gray-300 hover:bg-white/5">
              Activities Today
            </div>
            <div className="rounded-xl px-4 py-3 text-gray-300 hover:bg-white/5">
              Bookings Ops
            </div>
            <div className="rounded-xl px-4 py-3 text-gray-300 hover:bg-white/5">
              Rotten Deals
            </div>
            <div className="rounded-xl px-4 py-3 text-gray-300 hover:bg-white/5">
              Weighted Pipeline
            </div>
          </nav>
        </aside>

        <section className="flex-1">
          <header className="border-b border-white/10 bg-[#0b1220]/80 backdrop-blur px-8 py-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Deals Pipeline</h2>
              <p className="text-sm text-gray-400 mt-1">
                Live data from Supabase
              </p>
            </div>

            <button className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition">
              + New Deal
            </button>
          </header>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              <div className="rounded-2xl bg-[#111827] border border-white/10 p-5">
                <p className="text-sm text-gray-400">Pipeline Value</p>
                <h3 className="mt-2 text-3xl font-bold text-white">
                  £{pipelineValue.toLocaleString()}
                </h3>
              </div>

              <div className="rounded-2xl bg-[#111827] border border-white/10 p-5">
                <p className="text-sm text-gray-400">Total Deals</p>
                <h3 className="mt-2 text-3xl font-bold text-amber-400">
                  {safeDeals.length}
                </h3>
              </div>

              <div className="rounded-2xl bg-[#111827] border border-white/10 p-5">
                <p className="text-sm text-gray-400">Booked Deals</p>
                <h3 className="mt-2 text-3xl font-bold text-emerald-400">
                  {bookedCount}
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto pb-4">
              <div className="flex gap-4 min-w-max">
                {groupedDeals.map(({ stage, deals }) => (
                  <div
                    key={stage}
                    className="w-72 rounded-2xl bg-[#111827] border border-white/10"
                  >
                    <div className="border-b border-white/10 px-4 py-4">
                      <h4 className="font-semibold text-white">{stage}</h4>
                      <p className="text-xs text-gray-400 mt-1">
                        {deals.length} deals
                      </p>
                    </div>

                    <div className="p-4 min-h-[420px] space-y-3">
                      {deals.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm text-gray-500">
                          No deals yet
                        </div>
                      ) : (
                        deals.map((deal) => (
                          <div
                            key={deal.id}
                            className="rounded-xl bg-white/[0.03] border border-white/10 p-4"
                          >
                            <p className="font-medium text-white">
                              {deal.title}
                            </p>

                            <p className="text-sm text-gray-400 mt-2">
                              £{(deal.deal_value ?? 0).toLocaleString()}
                            </p>

                            <div className="mt-3 space-y-1">
                              <p className="text-xs text-cyan-300">
                                Next: {deal.next_activity_type ?? "none"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {deal.next_activity_at
                                  ? new Date(
                                      deal.next_activity_at
                                    ).toLocaleString()
                                  : "No next action"}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}