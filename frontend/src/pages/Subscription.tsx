import { Check } from 'lucide-react';
import type { StudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';

export function Subscription({ studio }: { studio: StudioState }) {
  const { quota, setQuota, payments, setPayments, showToast } = studio;
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">แพ็กเกจสมาชิกและโควต้า</h1>
          <p className="text-xs text-[#A1A1A6] mt-1">จัดการแพ็กเกจสมาชิก โควต้าคงเหลือ และประวัติการชำระเงิน</p>
        </div>
        <div className="px-4 py-2 rounded-full bg-[#1C1C1E] border border-white/[0.10] text-xs">
          แพ็กเกจปัจจุบัน: <strong className="text-[#0A84FF]">{quota.plan}</strong> • คงเหลือ:{' '}
          <strong className="font-mono tabular-nums text-[#F5F5F7]">
            {quota.remaining} / {quota.total} เครดิต
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            name: 'Free',
            price: '฿0',
            credits: 40,
            desc: 'สำหรับทดลองระบบและสร้างวิดีโอสั้น',
            perks: ['40 Credits / เดือน', 'ความละเอียดสูงสุด 720p', 'ความยาวสูงสุด 5 นาที'],
          },
          {
            name: 'Plus',
            price: '฿1,490',
            credits: 250,
            desc: 'สำหรับผู้กำกับอิสระและครีเอเตอร์',
            perks: ['250 Credits / เดือน', 'ความละเอียดสูงสุด 1080p Full HD', 'Character Reference Lock ไม่จำกัด'],
          },
          {
            name: 'Premium',
            price: '฿3,990',
            credits: 800,
            desc: 'สำหรับสตูดิโอและงานภาพยนตร์ระดับ 4K',
            perks: ['800 Credits / เดือน', '4K UHD & ProRes Export', 'Priority GPU Queue'],
          },
        ].map((plan) => {
          const isCurrent = quota.plan === plan.name;
          return (
            <div
              key={plan.name}
              className={`apple-card p-5 flex flex-col justify-between gap-5 transition-all ${
                isCurrent ? '!border-[#0A84FF]/65 ring-1 ring-[#0A84FF]/30' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#F5F5F7]">{plan.name}</h3>
                  {isCurrent && <StatusBadge status="Approved" />}
                </div>
                <p className="text-2xl font-semibold tabular-nums text-[#F5F5F7]">
                  {plan.price} <span className="text-xs font-normal text-[#8E8E93]">/ เดือน</span>
                </p>
                <p className="text-xs text-[#A1A1A6]">{plan.desc}</p>
                <ul className="space-y-2 pt-2 text-xs text-[#F5F5F7]">
                  {plan.perks.map((pk) => (
                    <li key={pk} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#30D158] shrink-0" /> {pk}
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                variant={isCurrent ? 'secondary' : 'primary'}
                onClick={() => {
                  setQuota({ remaining: quota.remaining + plan.credits, total: plan.credits, plan: plan.name as any });
                  setPayments((prev) => [
                    {
                      id: `INV-${Date.now().toString().slice(-4)}`,
                      date: 'วันนี้',
                      plan: `${plan.name} Plan`,
                      amount: plan.price,
                      method: 'Visa •••• 4242',
                      status: 'Paid',
                    },
                    ...prev,
                  ]);
                  showToast(`เปลี่ยนแพ็กเกจเป็น ${plan.name} (+${plan.credits} Credits) เรียบร้อยแล้ว`);
                }}
              >
                {isCurrent ? 'Add Top-Up Credits' : `Upgrade to ${plan.name}`}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Payment History */}
      <div className="apple-card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] text-xs font-semibold text-[#F5F5F7]">
          Payment History
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.03] text-[#A1A1A6] border-b border-white/[0.08]">
            <tr>
              <th className="py-2.5 px-4 font-medium">Invoice</th>
              <th className="py-2.5 px-4 font-medium">Date</th>
              <th className="py-2.5 px-4 font-medium">Plan</th>
              <th className="py-2.5 px-4 font-medium">Method</th>
              <th className="py-2.5 px-4 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {payments.map((pay) => (
              <tr key={pay.id} className="hover:bg-white/[0.03]">
                <td className="py-2.5 px-4 font-mono tabular-nums text-[#F5F5F7]">{pay.id}</td>
                <td className="py-2.5 px-4 text-[#A1A1A6]">{pay.date}</td>
                <td className="py-2.5 px-4 text-[#F5F5F7]">{pay.plan}</td>
                <td className="py-2.5 px-4 text-[#A1A1A6]">{pay.method}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#30D158]">{pay.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
