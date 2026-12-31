import {
  AUTO_SIZE_CATEGORIES,
  AUTO_PRICE_TABLE_DEC_2026,
  AUTO_MONTHLY_DESCRIPTION,
  AUTO_MONTHLY_INCLUSIONS,
  AUTO_HEAVY_SOILING_NOTE,
  POLICY,
} from '@/lib/services-core/constants';

const SIZE_LABELS: Record<(typeof AUTO_SIZE_CATEGORIES)[number], string> = {
  hatch: 'Hatch',
  sedan: 'Sedan',
  suv: 'SUV',
  ute: 'Ute',
  van: 'Van',
  '4wd': '4WD',
};

export function CarDetailingPrices() {
  return (
    <section aria-labelledby="car-detailing-prices" className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 md:p-6" style={{ color: '#0F3D2E' }}>
      <h2 id="car-detailing-prices" className="text-xl font-bold md:text-2xl">Car detailing prices</h2>
      <p className="mt-2 text-sm text-slate-600">Standard prices per visit for vehicles with up to two seat rows.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full table-fixed text-left text-xs sm:text-sm">
            <colgroup>
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[19%]" />
              <col className="w-[20%]" />
              <col className="w-[25%]" />
            </colgroup>
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th scope="col" className="py-3 pr-1 font-medium">Vehicle</th>
              <th scope="col" className="px-0.5 py-3 font-medium sm:px-1">Express</th>
              <th scope="col" className="px-0.5 py-3 font-medium sm:px-1" aria-label="Interior Reset"><span className="sm:hidden">Interior</span><span className="hidden sm:inline">Interior Reset</span></th>
              <th scope="col" className="px-0.5 py-3 font-medium sm:px-1">Signature Full</th>
              <th scope="col" className="py-3 pl-1 font-medium" aria-label="Monthly Maintenance"><span className="sm:hidden">Monthly</span><span className="hidden sm:inline">Monthly Maintenance</span></th>
            </tr>
          </thead>
          <tbody>
            {AUTO_SIZE_CATEGORIES.map((size) => {
              const prices = AUTO_PRICE_TABLE_DEC_2026[size];
              return (
                <tr key={size} className="border-b border-slate-100 last:border-0">
                  <th scope="row" className="py-3 pr-1 font-medium">{SIZE_LABELS[size]}</th>
                  <td className="px-0.5 py-3 sm:px-1">${prices['auto.wash']}</td>
                  <td className="px-0.5 py-3 sm:px-1">${prices['auto.interior']}</td>
                  <td className="px-0.5 py-3 sm:px-1">${prices['auto.full']}</td>
                  <td className="py-3 pl-1">${prices['auto.monthly']}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p>
          <strong className="font-semibold">Monthly Maintenance:</strong> {AUTO_MONTHLY_INCLUSIONS.join(', ').toLowerCase()}.{' '}
          {AUTO_MONTHLY_DESCRIPTION} The monthly price is per visit.
        </p>
        <p>{AUTO_HEAVY_SOILING_NOTE}</p>
        <p>Travel is $1.20 per km beyond {POLICY.travelBaseKm} km.</p>
      </div>
    </section>
  );
}
