import type { StudioState } from '../hooks/useStudioState';

export function HistoryPage({ studio }: { studio: StudioState }) {
  const { navSection, history } = studio;
  if (navSection !== 'history') return null;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">ประวัติการสร้างด้วย AI</h1>
        <p className="text-xs text-[#A1A1A6] mt-1">รายการประมวลผลและการใช้เครดิตทั้งหมด</p>
      </div>
      <div className="apple-card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.03] text-[#A1A1A6] border-b border-white/[0.08]">
            <tr>
              <th className="py-3 px-4 font-medium">รหัส</th>
              <th className="py-3 px-4 font-medium">ขั้นตอน</th>
              <th className="py-3 px-4 font-medium">รายละเอียด</th>
              <th className="py-3 px-4 font-medium">เครดิตที่ใช้</th>
              <th className="py-3 px-4 font-medium text-right">เวลา</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {history.map((h) => (
              <tr key={h.id} className="hover:bg-white/[0.03] transition-colors">
                <td className="py-3 px-4 font-mono tabular-nums text-[#8E8E93]">{h.id}</td>
                <td className="py-3 px-4 font-medium text-[#F5F5F7]">{h.stage}</td>
                <td className="py-3 px-4 text-[#A1A1A6]">{h.action}</td>
                <td className="py-3 px-4 font-mono tabular-nums text-[#64D2FF]">-{h.credits} เครดิต</td>
                <td className="py-3 px-4 text-right text-[#8E8E93]">{h.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
