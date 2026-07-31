import { auth } from "@/lib/auth";
import { getUserPoints } from "@/actions/points";
import { REDEMPTION_TIERS } from "@/constants/points";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Poin Saya" };

export default async function PointsPage() {
  const session = await auth();
  const userId = session!.user!.id!;
  const { balance, totalEarned, totalRedeemed, ledger } =
    await getUserPoints(userId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Poin Saya</h1>
        <p className="mt-1 text-slate-500">
          Kumpulkan poin dan tukarkan untuk diskon pembelian kursus
        </p>
      </div>

      {/* ── Balance hero ────────────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-400 via-orange-400 to-orange-500 p-8 text-white shadow-lg">
        <p className="text-sm font-medium opacity-90">Total Poin Aktif</p>
        <div className="mt-2 text-5xl font-extrabold">{balance}</div>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-white/20 p-3 text-center backdrop-blur-sm">
            <p className="text-xl font-bold">+{totalEarned}</p>
            <p className="text-xs opacity-90">Total Didapat</p>
          </div>
          <div className="rounded-xl bg-white/20 p-3 text-center backdrop-blur-sm">
            <p className="text-xl font-bold">-{totalRedeemed}</p>
            <p className="text-xs opacity-90">Total Dipakai</p>
          </div>
        </div>
      </div>

      {/* ── Redemption tiers ────────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Opsi Penukaran Poin
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {REDEMPTION_TIERS.map((tier) => {
            const canRedeem = balance >= tier.pointsRequired;
            return (
              <div
                key={tier.pointsRequired}
                className={`rounded-2xl border-2 p-5 transition ${
                  canRedeem
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 bg-white opacity-60"
                }`}
              >
                <div className="text-2xl font-extrabold text-blue-600">
                  {tier.discountPercent}%
                </div>
                <div className="mt-1 font-semibold text-slate-900">
                  {tier.label}
                </div>
                <div className="mt-2 text-sm text-slate-500">
                  {tier.description}
                </div>
                <div className="mt-3 text-xs font-medium text-slate-400">
                  Butuh {tier.pointsRequired} poin
                </div>
                {canRedeem && (
                  <span className="mt-2 inline-block rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                    Tersedia
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-400">
          * Poin ditukar otomatis saat checkout. Pilih opsi di halaman pembayaran.
        </p>
      </section>

      {/* ── Points history ──────────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Riwayat Poin
        </h2>
        {ledger.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-400">
            <span className="text-3xl">⭐</span>
            <p className="mt-2 text-sm">Belum ada riwayat poin</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500">
                    Keterangan
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500">
                    Tipe
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
                    Poin
                  </th>
                  <th className="hidden px-5 py-3 text-right text-xs font-semibold text-slate-500 sm:table-cell">
                    Tanggal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 text-slate-700">
                      {entry.reason}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          entry.type === "EARNED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {entry.type === "EARNED" ? "Didapat" : "Ditukar"}
                      </span>
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-bold ${
                        entry.type === "EARNED"
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {entry.type === "EARNED" ? "+" : "-"}
                      {entry.points}
                    </td>
                    <td className="hidden px-5 py-3.5 text-right text-xs text-slate-400 sm:table-cell">
                      {formatRelativeTime(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── How to earn ─────────────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Cara Mendapatkan Poin
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: "📖", label: "Selesaikan Pelajaran", points: 10 },
            { icon: "📝", label: "Lulus Quiz", points: 25 },
            { icon: "🎓", label: "Selesaikan Kursus", points: 100 },
            { icon: "🎉", label: "Pendaftaran Pertama", points: 50 },
            { icon: "👤", label: "Lengkapi Profil", points: 20 },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <span className="text-2xl">{item.icon}</span>
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {item.label}
                </p>
                <p className="text-xs text-yellow-600 font-semibold">
                  +{item.points} poin
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
